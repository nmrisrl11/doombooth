import { ASSET_VERSIONS } from "@/lib/asset-versions";

const RAW_R2_BASE_URL = (import.meta.env.VITE_R2_ASSETS_URL ?? "").trim();

/**
 * Normalized Cloudflare R2 public origin (no trailing slash), or empty string
 * when running strictly against local `public/images/*` assets.
 */
export const R2_ASSETS_ORIGIN = RAW_R2_BASE_URL.replace(/\/+$/, "");

/**
 * Tiers under `public/images/` that are synced to and served from Cloudflare R2.
 * Local landing assets (`hero-backdrop.webp`, `sample-portrait.webp`) intentionally
 * remain same-origin in `public/images/` for fast LCP.
 */
export const R2_ASSET_TIERS = ["frames", "stickers", "suits"] as const;

export type R2AssetTier = (typeof R2_ASSET_TIERS)[number];

const R2_PREFIX = "/images/";

function appendVersion(url: string, version?: string): string {
	if (!version) return url;
	return `${url}${url.includes("?") ? "&" : "?"}v=${encodeURIComponent(version)}`;
}

/**
 * Extracts the R2 object key (e.g. `frames/imax-backdrop.webp`) if `path`
 * belongs to one of the R2-managed tiers (`frames/`, `stickers/`, `suits/`).
 * Returns `null` for local-only assets, data/blob URLs, or already-absolute URLs.
 */
export function getR2AssetKey(path: string): string | null {
	if (!path.startsWith(R2_PREFIX)) return null;
	const relative = path.slice(R2_PREFIX.length);
	const slashIndex = relative.indexOf("/");
	if (slashIndex === -1) return null;
	const tier = relative.slice(0, slashIndex);
	if (!(R2_ASSET_TIERS as readonly string[]).includes(tier)) return null;
	return relative;
}

/**
 * Resolves a DoomBooth image path to its Cloudflare R2 URL with `?v=<hash>` cache busting
 * when `VITE_R2_ASSETS_URL` is configured, or falls back to the local `/images/...` path.
 *
 * Accepts an optional `r2Origin` override for deterministic unit testing.
 */
export function resolveAssetUrl(path: string, r2Origin: string = R2_ASSETS_ORIGIN): string {
	const key = getR2AssetKey(path);
	if (!key) return path;

	const version = ASSET_VERSIONS[key];
	const normalizedOrigin = r2Origin.replace(/\/+$/, "");
	if (normalizedOrigin) {
		return appendVersion(`${normalizedOrigin}/${key}`, version);
	}
	return appendVersion(path, version);
}
