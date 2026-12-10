#!/usr/bin/env python3
"""Optimize DoomBooth WebP assets (frames, stickers, suits) for fast CDN delivery.

Modeled on AniBoop's WebP optimizer:
- Zeroes sub-perceptual alpha noise (<= 1) and hidden RGB data under fully transparent pixels
- Uses lossless alpha (alpha_quality=100) for crisp sticker/suit cutouts
- Uses maximum VP8 search effort (method=6) for smallest possible WebP payloads
- Enforces tier-appropriate max dimensions (suits: 1080x1350, frames: 1200px, stickers: 768px)

Usage:
    python scripts/optimize-assets.py                     # Optimize all R2 tiers in public/images/
    python scripts/optimize-assets.py --tier stickers     # Optimize only stickers
    python scripts/optimize-assets.py --file path/to.png  # Convert/optimize a single file to WebP
    python scripts/optimize-assets.py --dry-run           # Report potential savings without overwriting
"""

from __future__ import annotations

import argparse
import io
import sys
from pathlib import Path
from typing import Dict, List, Optional, Tuple

try:
    from PIL import Image
    import numpy as np
except ImportError as err:
    print(f"Error: Missing required library: {err}")
    print("Install requirements: python -m pip install Pillow numpy")
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[1]
IMAGES_DIR = ROOT / "public" / "images"
ASSET_TIERS = ("frames", "stickers", "suits")

# Tier encoding profiles: (max_width, max_height, quality, preserve_alpha)
TIER_PROFILES: Dict[str, Tuple[int, int, int, bool]] = {
    "frames": (1200, 1800, 82, False),
    "stickers": (768, 768, 82, True),
    "suits": (1080, 1350, 84, True),
}

DEFAULT_METHOD = 6
DEFAULT_ALPHA_QUALITY = 100
DEFAULT_CLEAN_NOISE = 1


def clean_transparent_rgb(img: Image.Image, clean_noise: int = DEFAULT_CLEAN_NOISE) -> Image.Image:
    """Zero out alpha haze and hidden RGB values under fully transparent pixels."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba)
    alpha = arr[:, :, 3]
    transparent_mask = alpha <= clean_noise
    arr[transparent_mask, 0] = 0
    arr[transparent_mask, 1] = 0
    arr[transparent_mask, 2] = 0
    arr[transparent_mask, 3] = 0
    return Image.fromarray(arr, mode="RGBA")


def optimize_image(
    src_path: Path,
    tier: str,
    dry_run: bool = False,
) -> Tuple[int, int, bool]:
    """Optimize a single image to WebP. Returns (before_bytes, after_bytes, changed)."""
    max_w, max_h, quality, preserve_alpha = TIER_PROFILES[tier]
    before_bytes = src_path.stat().st_size

    with Image.open(src_path) as raw:
        img = raw.copy()

    if img.width > max_w or img.height > max_h:
        img.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)

    has_alpha = preserve_alpha and (img.mode in ("RGBA", "LA") or "transparency" in img.info)
    if has_alpha:
        img = clean_transparent_rgb(img)
    else:
        img = img.convert("RGB")

    buf = io.BytesIO()
    save_kwargs = {
        "format": "WEBP",
        "quality": quality,
        "method": DEFAULT_METHOD,
    }
    if has_alpha:
        save_kwargs["alpha_quality"] = DEFAULT_ALPHA_QUALITY
    img.save(buf, **save_kwargs)
    optimized_bytes = buf.getvalue()
    after_bytes = len(optimized_bytes)

    dest_path = src_path.with_suffix(".webp")
    is_conversion = src_path.suffix.lower() != ".webp"
    should_write = is_conversion or after_bytes < before_bytes

    if not should_write:
        return before_bytes, before_bytes, False

    if not dry_run:
        dest_path.write_bytes(optimized_bytes)
    return before_bytes, after_bytes, True


def infer_tier(path: Path) -> Optional[str]:
    for tier in ASSET_TIERS:
        if tier in path.parts:
            return tier
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Optimize DoomBooth WebP assets.")
    parser.add_argument(
        "--tier",
        choices=("all", *ASSET_TIERS),
        default="all",
        help="Asset tier to optimize (default: all).",
    )
    parser.add_argument("--file", type=Path, help="Single image file to optimize/convert to WebP.")
    parser.add_argument("--dry-run", action="store_true", help="Measure savings without writing files.")
    args = parser.parse_args()

    targets: List[Tuple[Path, str]] = []
    if args.file:
        target_path = args.file.resolve()
        if not target_path.is_file():
            print(f"[ERROR] File not found: {target_path}")
            return 1
        tier = args.tier if args.tier != "all" else (infer_tier(target_path) or "stickers")
        targets.append((target_path, tier))
    else:
        tiers = ASSET_TIERS if args.tier == "all" else (args.tier,)
        for tier in tiers:
            tier_dir = IMAGES_DIR / tier
            if not tier_dir.is_dir():
                continue
            for ext in ("*.webp", "*.png", "*.jpg", "*.jpeg"):
                for path in sorted(tier_dir.glob(ext)):
                    targets.append((path, tier))

    if not targets:
        print("No assets found to optimize.")
        return 0

    total_before = 0
    total_after = 0
    changed_count = 0

    for path, tier in targets:
        before, after, changed = optimize_image(path, tier, dry_run=args.dry_run)
        total_before += before
        total_after += after
        if changed:
            changed_count += 1
            saved_pct = ((before - after) / before * 100) if before else 0
            prefix = "[DRY-RUN]" if args.dry_run else "[OPTIMIZED]"
            rel = path.relative_to(ROOT) if path.is_relative_to(ROOT) else path
            print(f"{prefix} {rel}: {before / 1024:.1f} KB -> {after / 1024:.1f} KB (-{saved_pct:.1f}%)")

    saved_kb = (total_before - total_after) / 1024
    print(
        f"Done: {changed_count}/{len(targets)} asset(s) improved "
        f"({total_before / 1024:.1f} KB -> {total_after / 1024:.1f} KB, saved {saved_kb:.1f} KB)."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
