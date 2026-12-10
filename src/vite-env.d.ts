/// <reference types="vite/client" />

interface ImportMetaEnv {
	/**
	 * Optional Cloudflare R2 public bucket URL (e.g. `https://pub-xxxx.r2.dev` or a custom domain).
	 * When unset, R2-managed tiers (`frames/`, `stickers/`, `suits/`) fall back to local `/images/*`.
	 */
	readonly VITE_R2_ASSETS_URL?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
