#!/usr/bin/env python3
"""Synchronize DoomBooth WebP assets (frames, stickers, suits) to Cloudflare R2.

Modeled on AniBoop's R2 pipeline:
- Parallel S3-compatible uploads via boto3 (`Cache-Control: public, max-age=31536000, immutable`)
- Deterministic 8-char SHA-256 content hashes written to `src/lib/asset-versions.ts`
- Remote existence audit (`--check`) and live CDN byte-for-byte verification (`--verify-cdn`)

Usage:
    python scripts/sync-r2.py                    # Upload missing or size-changed WebPs to R2
    python scripts/sync-r2.py --dry-run          # Preview planned uploads without network writes
    python scripts/sync-r2.py --tier suits       # Sync or audit a single tier (frames|stickers|suits|all)
    python scripts/sync-r2.py --force            # Re-upload all files (refresh headers/content)
    python scripts/sync-r2.py --sync-versions    # Recompute SHA-256 hashes in src/lib/asset-versions.ts
    python scripts/sync-r2.py --check            # Verify all local tier assets exist on R2
    python scripts/sync-r2.py --verify-cdn       # Fetch live ?v=<hash> R2 URLs and verify bytes match local files
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parents[1]
IMAGES_DIR = ROOT / "public" / "images"
VERSIONS_FILE = ROOT / "src" / "lib" / "asset-versions.ts"

CACHE_CONTROL_IMMUTABLE = "public, max-age=31536000, immutable"
ASSET_TIERS = ("frames", "stickers", "suits")
MAX_WORKERS = 12


def load_env() -> Dict[str, str]:
    """Load environment variables from .env, .env.local, and os.environ."""
    env: Dict[str, str] = {}
    for env_file in [ROOT / ".env", ROOT / ".env.local"]:
        if env_file.is_file():
            try:
                for line in env_file.read_text(encoding="utf-8").splitlines():
                    line = line.strip()
                    if not line or line.startswith("#") or "=" not in line:
                        continue
                    key, val = line.split("=", 1)
                    key = key.strip()
                    val = val.strip().strip("'\"")
                    if key:
                        env[key] = val
            except Exception:
                pass
    for k, v in os.environ.items():
        env[k] = v
    return env


def get_r2_client() -> Tuple[Optional[object], Optional[str], Optional[str]]:
    """Create a boto3 S3 client configured for Cloudflare R2."""
    try:
        import boto3
        from botocore.config import Config
    except ImportError:
        return None, None, "boto3 is not installed. Run 'python -m pip install boto3' to enable R2 sync."

    env = load_env()
    account_id = env.get("R2_ACCOUNT_ID")
    access_key = env.get("R2_ACCESS_KEY_ID")
    secret_key = env.get("R2_SECRET_ACCESS_KEY")
    bucket_name = env.get("R2_BUCKET_NAME", "doombooth-assets")

    if not account_id or not access_key or not secret_key:
        missing = []
        if not account_id:
            missing.append("R2_ACCOUNT_ID")
        if not access_key:
            missing.append("R2_ACCESS_KEY_ID")
        if not secret_key:
            missing.append("R2_SECRET_ACCESS_KEY")
        return None, None, f"Missing R2 credentials in .env.local: {', '.join(missing)}"

    endpoint_url = f"https://{account_id}.r2.cloudflarestorage.com"
    client = boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(signature_version="s3v4", max_pool_connections=MAX_WORKERS + 4),
    )
    return client, bucket_name, None


def collect_local_assets(
    tiers: Tuple[str, ...] = ASSET_TIERS,
    images_dir: Path = IMAGES_DIR,
) -> List[Tuple[Path, str]]:
    """Return sorted (local_path, remote_key) pairs for all WebP files in the selected tiers."""
    pairs: List[Tuple[Path, str]] = []
    for tier in tiers:
        tier_dir = images_dir / tier
        if not tier_dir.is_dir():
            continue
        for file_path in sorted(tier_dir.glob("*.webp")):
            remote_key = f"{tier}/{file_path.name}"
            pairs.append((file_path, remote_key))
    return pairs


def compute_file_hash(file_path: Path) -> str:
    """Compute an 8-character SHA-256 content hash for cache-busting `?v=<hash>`."""
    return hashlib.sha256(file_path.read_bytes()).hexdigest()[:8]


def sync_version_manifest(images_dir: Path = IMAGES_DIR) -> int:
    """Compute SHA-256 content hashes for all R2-managed assets and write src/lib/asset-versions.ts."""
    pairs = collect_local_assets(ASSET_TIERS, images_dir)
    if not pairs:
        print(f"[R2 ERROR] No WebP assets found under {images_dir}")
        return 1

    lines = [
        "/**",
        " * Content-addressable 8-char SHA-256 hashes for R2-managed WebP assets.",
        " * Generated by `npm run assets:sync-versions` — do not edit manually.",
        " */",
        "export const ASSET_VERSIONS: Readonly<Record<string, string>> = {",
    ]
    for local_path, remote_key in pairs:
        version_hash = compute_file_hash(local_path)
        lines.append(f'\t"{remote_key}": "{version_hash}",')
    lines.append("};")
    lines.append("")

    VERSIONS_FILE.parent.mkdir(parents=True, exist_ok=True)
    VERSIONS_FILE.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {len(pairs)} asset version hashes to {VERSIONS_FILE.relative_to(ROOT)}.")
    return 0


def read_manifest_versions() -> Dict[str, str]:
    """Parse existing `ASSET_VERSIONS` entries from src/lib/asset-versions.ts."""
    if not VERSIONS_FILE.is_file():
        return {}
    content = VERSIONS_FILE.read_text(encoding="utf-8")
    return dict(re.findall(r'"([^"]+)":\s*"([a-f0-9]+)"', content))


def list_remote_objects(s3_client, bucket: str, tiers: Tuple[str, ...] = ASSET_TIERS) -> Dict[str, int]:
    """Fetch all remote object keys and sizes for the requested tiers."""
    remote_objects: Dict[str, int] = {}
    paginator = s3_client.get_paginator("list_objects_v2")
    for tier in tiers:
        prefix = f"{tier}/"
        for page in paginator.paginate(Bucket=bucket, Prefix=prefix):
            for obj in page.get("Contents", []):
                remote_objects[obj["Key"]] = int(obj["Size"])
    return remote_objects


def upload_single_file(
    s3_client,
    bucket: str,
    local_path: Path,
    remote_key: str,
    dry_run: bool = False,
) -> Tuple[str, bool, str]:
    """Upload a single WebP file to R2 with immutable caching headers."""
    if dry_run:
        size_kb = local_path.stat().st_size / 1024
        return remote_key, True, f"[DRY-RUN] Would upload {remote_key} ({size_kb:.1f} KB)"

    try:
        body = local_path.read_bytes()
        s3_client.put_object(
            Bucket=bucket,
            Key=remote_key,
            Body=body,
            ContentType="image/webp",
            CacheControl=CACHE_CONTROL_IMMUTABLE,
        )
        size_kb = len(body) / 1024
        return remote_key, True, f"[R2] Uploaded {remote_key} ({size_kb:.1f} KB)"
    except Exception as exc:
        return remote_key, False, f"[R2 ERROR] Failed uploading {remote_key}: {exc}"


def cmd_sync(tiers: Tuple[str, ...], dry_run: bool, force: bool, skip_if_unconfigured: bool) -> int:
    """Sync missing or size-changed WebPs to Cloudflare R2 in parallel."""
    client, bucket, err = get_r2_client()
    if err:
        if skip_if_unconfigured:
            print(f"[R2 SKIP] {err}")
            return 0
        print(f"[R2 ERROR] {err}")
        return 1

    local_pairs = collect_local_assets(tiers)
    if not local_pairs:
        print(f"[R2] No local WebP assets found for tiers: {', '.join(tiers)}")
        return 0

    remote_objects = {} if force else list_remote_objects(client, bucket, tiers)
    to_upload: List[Tuple[Path, str]] = []
    skipped = 0

    for local_path, remote_key in local_pairs:
        local_size = local_path.stat().st_size
        remote_size = remote_objects.get(remote_key)
        if not force and remote_size == local_size:
            skipped += 1
            continue
        to_upload.append((local_path, remote_key))

    print(
        f"R2 sync ({bucket}): {len(to_upload)} to upload, {skipped} unchanged "
        f"(tiers: {', '.join(tiers)})"
    )
    if not to_upload:
        return 0

    failures = 0
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        futures = [
            executor.submit(upload_single_file, client, bucket, local_path, remote_key, dry_run)
            for local_path, remote_key in to_upload
        ]
        for future in as_completed(futures):
            _key, ok, msg = future.result()
            print(msg)
            if not ok:
                failures += 1

    if failures:
        print(f"[R2 ERROR] {failures} upload(s) failed.")
        return 1

    print(f"[R2 OK] Synced {len(to_upload)} asset(s) to {bucket}.")
    return 0


def cmd_check(tiers: Tuple[str, ...]) -> int:
    """Audit that every asset in the selected tiers exists on R2 and matches size."""
    client, bucket, err = get_r2_client()
    if err:
        print(f"[R2 ERROR] {err}")
        return 1

    local_pairs = collect_local_assets(tiers)
    manifest_keys = [k for k in read_manifest_versions() if k.split("/", 1)[0] in tiers]
    remote_objects = list_remote_objects(client, bucket, tiers)

    expected_keys = sorted(set(manifest_keys) | {k for _, k in local_pairs})
    local_by_key = {k: p for p, k in local_pairs}

    missing: List[str] = []
    mismatched: List[str] = []

    for key in expected_keys:
        if key not in remote_objects:
            missing.append(key)
            continue
        local_path = local_by_key.get(key)
        if local_path and local_path.stat().st_size != remote_objects[key]:
            mismatched.append(
                f"{key} (local={local_path.stat().st_size}B, remote={remote_objects[key]}B)"
            )

    if missing or mismatched:
        if missing:
            print(f"[R2 CHECK FAILED] Missing {len(missing)} object(s) on {bucket}:")
            for key in missing:
                print(f"  - {key}")
        if mismatched:
            print(f"[R2 CHECK FAILED] Size mismatch on {len(mismatched)} object(s):")
            for item in mismatched:
                print(f"  - {item}")
        return 1

    print(f"[R2 CHECK OK] All {len(expected_keys)} assets verified in bucket '{bucket}'.")
    return 0


def cmd_verify_cdn(tiers: Tuple[str, ...]) -> int:
    """Fetch public ?v=<hash> URLs from VITE_R2_ASSETS_URL and compare bytes against local WebPs."""
    env = load_env()
    base_url = env.get("VITE_R2_ASSETS_URL", "").strip().rstrip("/")
    if not base_url:
        print("[R2 ERROR] VITE_R2_ASSETS_URL is not set in .env.local or environment.")
        return 1

    versions = read_manifest_versions()
    local_pairs = collect_local_assets(tiers)
    if not local_pairs:
        print("[R2 ERROR] No local assets found to compare against CDN.")
        return 1

    def verify_one(pair: Tuple[Path, str]) -> Tuple[str, bool, str]:
        local_path, remote_key = pair
        version = versions.get(remote_key)
        url = f"{base_url}/{remote_key}"
        if version:
            url = f"{url}?v={version}"
        req = urllib.request.Request(url, headers={"User-Agent": "DoomBooth-R2-Verify/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                remote_bytes = resp.read()
                cache_control = resp.headers.get("Cache-Control", "")
                local_bytes = local_path.read_bytes()
                if remote_bytes != local_bytes:
                    return remote_key, False, f"[CDN MISMATCH] {url} bytes differ from {local_path}"
                if "immutable" not in cache_control.lower():
                    return (
                        remote_key,
                        True,
                        f"[CDN WARN] {remote_key} matched bytes, but Cache-Control is '{cache_control}'",
                    )
                return remote_key, True, ""
        except urllib.error.URLError as exc:
            return remote_key, False, f"[CDN ERROR] {url}: {exc}"

    failures = 0
    warnings = 0
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        for _key, ok, msg in executor.map(verify_one, local_pairs):
            if not ok:
                print(msg)
                failures += 1
            elif msg:
                print(msg)
                warnings += 1

    if failures:
        print(f"[CDN VERIFY FAILED] {failures}/{len(local_pairs)} asset(s) failed verification.")
        return 1

    print(
        f"[CDN VERIFY OK] {len(local_pairs)} asset(s) verified byte-for-byte at {base_url}"
        + (f" ({warnings} Cache-Control warning(s))." if warnings else ".")
    )
    return 0


def parse_tiers(tier_arg: str) -> Tuple[str, ...]:
    if tier_arg == "all":
        return ASSET_TIERS
    return (tier_arg,)


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync DoomBooth WebP assets to Cloudflare R2.")
    parser.add_argument(
        "--tier",
        choices=("all", *ASSET_TIERS),
        default="all",
        help="Asset tier to sync or verify (default: all).",
    )
    parser.add_argument("--dry-run", action="store_true", help="Preview uploads without writing to R2.")
    parser.add_argument("--force", action="store_true", help="Re-upload even when remote file sizes match.")
    parser.add_argument(
        "--skip-if-unconfigured",
        action="store_true",
        help="Exit 0 with a warning if R2 credentials are not configured.",
    )
    parser.add_argument("--sync-versions", action="store_true", help="Update src/lib/asset-versions.ts hashes.")
    parser.add_argument("--check", action="store_true", help="Audit that all tier assets exist on R2.")
    parser.add_argument("--verify-cdn", action="store_true", help="Verify public CDN ?v=<hash> bytes.")
    args = parser.parse_args()

    tiers = parse_tiers(args.tier)

    if args.sync_versions:
        return sync_version_manifest()
    if args.check:
        return cmd_check(tiers)
    if args.verify_cdn:
        return cmd_verify_cdn(tiers)

    return cmd_sync(
        tiers=tiers,
        dry_run=args.dry_run,
        force=args.force,
        skip_if_unconfigured=args.skip_if_unconfigured,
    )


if __name__ == "__main__":
    sys.exit(main())
