# Cloudflare R2 Asset Storage & Caching Guide

DOOMBOOTH offloads heavy raster artwork — **frames** (`16` WebPs), **stickers** (`36` WebPs), and **Suit Up standees** (`8` WebPs; **60** assets total) — to **Cloudflare R2** (\$0 egress, `Cache-Control: public, max-age=31536000, immutable`), while keeping lightweight landing hero images (`hero-backdrop.webp`, `sample-portrait.webp`), PWA icons, and SEO root files local in `public/`.

---

## 1. Asset Split & Caching Strategy

| Asset Tier                                                                                    | Location                                                                                | Cache-Control                                           | Why                                                                                                                           |
| :-------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- | :------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------- |
| `frames/*.webp`, `stickers/*.webp`, `suits/*.webp`                                            | **Cloudflare R2** (local `public/images/*` fallback when `VITE_R2_ASSETS_URL` is unset) | `public, max-age=31536000, immutable` + `?v=<sha256-8>` | Keeps Git & Vercel builds lean as theme drops grow; \$0 egress; instant Service Worker runtime cache (`doombooth-r2-assets`). |
| `public/images/hero-backdrop.webp`, `sample-portrait.webp`                                    | **Local `public/images/`** (Vercel + SW precache)                                       | `public, max-age=86400` + SW precache                   | Fast same-origin LCP (~95 KB total) with zero cross-origin latency.                                                           |
| Vite chunks & `@fontsource-variable` `.woff2` (`/assets/*`)                                   | **Vercel + SW precache**                                                                | `public, max-age=31536000, immutable`                   | Content-hashed bundles with vendor `codeSplitting` (`react`, `radix`, `icons`, `state`).                                      |
| `/sw.js`, `/index.html`                                                                       | **Vercel**                                                                              | `public, max-age=0, must-revalidate`                    | Ensures browsers always pick up the latest release cleanly.                                                                   |
| `public/icons/*`, `og-image.jpg`, `robots.txt`, `sitemap.xml`, `llms.txt`, `site.webmanifest` | **Local `public/`**                                                                     | `3600`–`86400`                                          | Crawlers, social unfurls, and PWA install expect same-origin root paths.                                                      |

---

## 2. Cloudflare R2 Bucket Setup (`doombooth-assets.nmrisrl.dev`)

1. In the Cloudflare Dashboard → **R2 Object Storage**, create a bucket named `doombooth-assets` (Standard storage class).
2. Open **Settings → Custom Domains → + Add** and attach `doombooth-assets.nmrisrl.dev` (single-level subdomain under `*.nmrisrl.dev` for free Universal SSL, Edge CDN caching, and no `r2.dev` rate limits).
   - Ensure the `nmrisrl.dev` Cloudflare zone has **Caching → Configuration → Browser Cache TTL** set to **Respect Existing Headers** so our `max-age=31536000, immutable` header is preserved.
3. **Configure Bucket CORS Policy (Required for Canvas 2D PNG Export):**
   Because DOOMBOOTH composites frames, stickers, and suits onto an HTML5 `<canvas>` and calls `canvas.toBlob()`, R2 must return CORS headers matching `crossOrigin="anonymous"`.
   In **Settings → CORS Policy**, paste:
   ```json
   [
   	{
   		"AllowedOrigins": [
   			"http://localhost:5173",
   			"http://localhost:4173",
   			"https://doombooth.vercel.app"
   		],
   		"AllowedMethods": ["GET", "HEAD"],
   		"AllowedHeaders": ["*"],
   		"ExposeHeaders": ["Content-Length", "Content-Type"],
   		"MaxAgeSeconds": 3600
   	}
   ]
   ```
4. Create an **R2 API Token** with **Object Read & Write** permission scoped to `doombooth-assets`, and copy the Account ID, Access Key ID, and Secret Access Key into your local `.env.local`.

---

## 3. Environment Variables

### Local Development (`.env.local`, Git-ignored)

```env
VITE_R2_ASSETS_URL=https://doombooth-assets.nmrisrl.dev

# Local CLI Only — NEVER add to Vercel
R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=doombooth-assets
```

### Vercel (Production & Preview)

Set **only** the public URL variable:

- `VITE_R2_ASSETS_URL` = `https://doombooth-assets.nmrisrl.dev`

Never add `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, or `R2_SECRET_ACCESS_KEY` to Vercel.

---

## 4. Asset Pipeline Commands

Python dependencies for local asset optimization & syncing:

```bash
python -m pip install boto3 Pillow numpy
```

| Command                                  | Purpose                                                                                                                                                                                               |
| :--------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run assets:optimize`                | Optimize WebP/PNG assets in `public/images/{frames,stickers,suits}/` (cleans transparent RGB noise, `alpha_quality=100`, `method=6`). Supports `-- --tier suits`, `-- --file <path>`, `-- --dry-run`. |
| `npm run assets:sync-versions`           | Recompute 8-char SHA-256 content hashes in `src/lib/asset-versions.ts` for `?v=<hash>` cache busting.                                                                                                 |
| `npm run assets:sync-r2`                 | Parallel-upload missing or size-changed WebPs to R2 with `Cache-Control: public, max-age=31536000, immutable`. Supports `-- --dry-run`, `-- --tier frames`, `-- --force`.                             |
| `npm run assets:sync-r2 -- --check`      | Audit that all assets in `frames/`, `stickers/`, and `suits/` exist on R2 with matching file sizes.                                                                                                   |
| `npm run assets:sync-r2 -- --verify-cdn` | Fetch every public `?v=<hash>` URL from `VITE_R2_ASSETS_URL` and verify bytes match local WebPs.                                                                                                      |

### Safe Update Order (Prevents Stale Immutable Caching)

Whenever you add or replace artwork:

1. Optimize locally: `npm run assets:optimize`
2. Upload to R2 **first**: `npm run assets:sync-r2`
3. Update hashes in `src/lib/asset-versions.ts`: `npm run assets:sync-versions`
4. Verify live CDN bytes: `npm run assets:sync-r2 -- --verify-cdn`

---

## 5. Untracking Local Copies From Git (After R2 Is Live)

Once `npm run assets:sync-r2 -- --verify-cdn` passes and `VITE_R2_ASSETS_URL` is configured on Vercel (Production & Preview):

1. Uncomment the three `/public/images/{frames,stickers,suits}/` lines in `.gitignore`.
2. Untrack them from Git while keeping your local files on disk as an offline dev fallback:
   ```bash
   git rm -r --cached public/images/frames public/images/stickers public/images/suits
   ```
3. Commit and redeploy on Vercel — your Git repo and Vercel `dist/` bundle will immediately drop by ~4.2 MB.
