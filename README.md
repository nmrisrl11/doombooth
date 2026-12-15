# DOOMBOOTH

**Step into the Incursion.**

DOOMBOOTH is a 100% client-side, Doomsday-inspired browser photobooth built for fast, high-resolution photo strips, vertical stories, theatrical posters, and Suit Up standees. Snap photos with your camera or upload from your gallery, then add frames, filters, and original stickers. Inspect your full-resolution proof, export a PNG, or turn a multi-photo layout into a looping GIF. Photo processing stays on your device, with no accounts or photo uploads.

_DOOMBOOTH_ (`/ˈduːm.buːθ/`) pairs opening-weekend **Doomsday** hype with the tactile satisfaction of a classic **photobooth**. Under the hood, all frames, filters, stickers, and palettes live inside a modular `ThemePack` architecture so the core capture, layout, and Canvas 2D export engine stay cleanly separated from theme assets.

[Open DOOMBOOTH](https://doombooth.vercel.app) · [App Builders PH](https://appbuildersph.com/apps/doombooth)

## Features

| Feature                | What you can do                                                                                                                                                                                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Five export formats    | Switch between **4-Cut Strip** (`600×1800`), **Story / TikTok** (`1080×1920`), **IG Poster** (`1080×1350`), **2×2 Grid** (`1080×1080`), and **Suit Up** (`1080×1350` face-in-hole standees with 8 cinema-grade suits, live hood guide, and drag/zoom/tilt face fit). |
| Live camera & upload   | Capture via WebRTC (`getUserMedia`) with front/rear switching, mirror parity, `Off / 3s / 5s` timer, muteable Web Audio countdown & shutter SFX, and **Manual** or **Auto** multi-shot pacing—or upload images.                                                      |
| Film Roll management   | Tap any slot in the Film Roll to set the retake target, replace individual slots from your gallery, or clear slots cleanly without losing the rest of your strip.                                                                                                    |
| 16 cinematic frames    | Apply 16 original theatrical, character-power, and comic-splash artwork frames with adaptive dark legibility scrims so footer typography reads cleanly on any art.                                                                                                   |
| 10 color-grade filters | Preview 10 deterministic Canvas 2D filters live on your own captured photo, including _Latverian Emerald_, _Incursion Glitch_, _IMAX Noir_, and _Halftone Ink_.                                                                                                      |
| 54 original stickers   | Place lightweight die-cut WebP & SVG stickers across **Relics** (19 — including wearable Tactical Visor & 3D Cinema Glasses), **Arcane FX** (12), and **Stamps** (23 — theatrical badges, callouts & hashtags), then drag, scale, rotate, and flip.                  |
| Bottom-plate stamp     | Toggle and customize the print **Main Title** (`DOOMSDAY` default, up to 28 chars) and **Sub-Stamp** (16 movie/multiverse presets or custom text up to 48 chars), plus a subtle bottom-edge site credit.                                                             |
| Cinema Ticket Stub     | Toggle an Admit-One perforated **Cinema Ticket Stub** (`IMAX` / `DOLBY` / `3D` / `SCREENX` / `2D`, custom date, row, seat & screen) and drag, resize, or tilt it freely on your print with 1:1 PNG export parity.                                                    |
| Final Print Preview    | Inspect the exact flattened full-resolution PNG at **Fit View** or **Inspect 100%** (with 1:1 drag-to-pan), or switch multi-photo strips/grids to **Animated GIF** (**Loop** / **Boomerang**, **Fast / Normal / Slow**) before saving or sharing.                    |
| Deterministic PNG/GIF  | Export pixel-accurate PNGs rendered via HTML5 `<canvas>` 2D (`document.fonts.ready` awaited) or lazy-encoded 4:5 animated GIF flipbooks (`gifenc`), with native Web Share API fallback.                                                                              |

## Use DOOMBOOTH

1. **Choose your entry mode:** Start from the landing showcase and select **Open Booth**, **Upload Photo**, or pick any format card directly.
2. **Capture or upload photos:** Pick your layout (`4-Cut`, `9:16`, `4:5`, `2×2`, or `Suit Up`). In **Live Camera** mode, set your timer (`Off`, `3s`, `5s`), toggle mirror or camera lens, and choose **Manual** (single-shot auto-advance) or **Auto** (sequential multi-slot capture). In **Upload Photo** mode, drop or browse 1–4 images from your device.
3. **Customize in Studio:** Open **Continue to Studio** once all slots are filled.
   - **Frames:** Choose from 16 theatrical and comic-splash artwork frames.
   - **Filters:** Pick from 10 live-previewed cinematic and comic-book color grades.
   - **Stickers:** Browse **Relics**, **Arcane FX**, and **Stamps**; tap to place, drag to move, and use the corner handle to scale and rotate.
   - **Stamp:** Toggle the bottom-plate imprint, type a custom inscription, or pick a quick preset.
4. **Inspect and export:** Click **Preview & Save** to check the full-resolution PNG with **Inspect 100%**. With at least two filled slots, you can also select **Animated GIF** and choose **Loop** or **Boomerang**. Download your file or choose **Share**. If native sharing is unavailable, the file downloads instead.

## Privacy and fan-made notice

- **100% local in your browser:** Camera streams, uploaded photos, canvas compositing, and PNG encoding run strictly on your device using WebRTC and the HTML5 Canvas 2D API. Photos never leave your device, and there are no user accounts, cloud galleries, or backend servers.
- **Unofficial fan-made project:** DOOMBOOTH is an unofficial fan-made photobooth inspired by _Doomsday_. All frames, backdrops, and SVG stickers are original fan-made artwork. Not affiliated with or endorsed by Marvel Studios or Disney.

## Open source

If you enjoy DOOMBOOTH, [star the project on GitHub](https://github.com/nmrisrl11/doombooth). You can [fork the repo](https://github.com/nmrisrl11/doombooth/fork) to build your own booth or [open an issue](https://github.com/nmrisrl11/doombooth/issues) with feedback. For a new theme, start with the [ThemePack contract](src/themes/types.ts).

## Run locally

Use Git and Node.js 22+ with npm. Clone the repository and start the Vite development server:

```bash
git clone https://github.com/nmrisrl11/doombooth.git
cd doombooth
npm ci
```

Frames, stickers and suits are hosted separately. Create `.env.local` in the project root with this public URL for local development. No API keys are required.

```dotenv
VITE_R2_ASSETS_URL=https://doombooth-assets.nmrisrl.dev
```

Run `npm run dev` and open [localhost:5173](http://localhost:5173). For a deployment on another domain, [configure your own asset hosting and CORS](docs/r2-storage.md).

### Development commands

| Command                        | Purpose                                                            |
| ------------------------------ | ------------------------------------------------------------------ |
| `npm run dev`                  | Start the Vite dev server with hot module replacement              |
| `npm run typecheck`            | Run TypeScript project checks (`tsc -b --noEmit`)                  |
| `npm run lint`                 | Run Oxlint with `--deny-warnings`                                  |
| `npm run lint:tailwind`        | Lint Tailwind CSS v4 classes with `tailwind-lint`                  |
| `npm run lint:all`             | Run both Oxlint and Tailwind Lint                                  |
| `npm run format`               | Format source and docs with Oxfmt                                  |
| `npm run format:check`         | Check formatting with Oxfmt                                        |
| `npm run test`                 | Run the Vitest unit test suite                                     |
| `npm run build`                | Type-check and build the static bundle + `/sw.js` into `dist/`     |
| `npm run preview`              | Serve the production build locally                                 |
| `npm run assets:optimize`      | Optimize `frames/`, `stickers/`, and `suits/` WebPs locally        |
| `npm run assets:sync-r2`       | Parallel-upload WebPs to Cloudflare R2 (`--check`, `--verify-cdn`) |
| `npm run assets:sync-versions` | Recompute 8-char SHA-256 hashes in `src/lib/asset-versions.ts`     |

## Tech stack

| Layer                 | Technology                                                                                                                                                                                                                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application and build | React 19, TypeScript 7, Vite 8                                                                                                                                                                                                                                                                                        |
| UI and styling        | Tailwind CSS v4, shadcn/ui (`radix-nova`), Radix UI, custom DOOMBOOTH SVG icons + Lucide utility icons, self-hosted Fontsource variable fonts (`Oswald`, `Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`)                                                                                                             |
| State management      | Zustand (with automatic Object URL lifecycle cleanup)                                                                                                                                                                                                                                                                 |
| Rendering and export  | HTML5 Canvas 2D API (`src/lib/renderer.ts`), WebRTC `getUserMedia`, Web Share API                                                                                                                                                                                                                                     |
| Quality and testing   | Oxlint, Oxfmt, `tailwind-lint`, Vitest, Lefthook (`pre-commit` / `pre-push`), and parallel GitHub Actions CI (`.github/workflows/ci.yml`)                                                                                                                                                                             |
| Hosting & asset CDN   | Vercel static deployment (automated via GitHub Actions prebuilt deploy, `vercel.json` headers & SPA rewrites, `@vercel/analytics` pageviews + cookieless PostHog HTTP export tracking), Cloudflare R2 (`doombooth-assets.nmrisrl.dev`, immutable CDN + `?v=<hash>`), and production offline Service Worker (`/sw.js`) |

## Documentation

| Guide                                              | What it covers                                                                    |
| -------------------------------------------------- | --------------------------------------------------------------------------------- |
| [Brand foundation](docs/brand.md)                  | Naming, voice, microcopy, icon asset inventory, and fan-made disclaimer           |
| [Design system](docs/design-system.md)             | Obsidian/Emerald palette tokens, typography scale, and canvas format specs        |
| [Architecture](docs/architecture.md)               | Stack, 2-step flow, `ThemePack` contract, and normalized sticker coordinate math  |
| [Cloudflare R2 & Caching](docs/r2-storage.md)      | R2 bucket setup, CORS policy for Canvas 2D export, asset scripts, and SW caching  |
| [MVP specification](docs/mvp.md)                   | Wave 1 scope, capture/upload flows, asset packs, and acceptance criteria          |
| [Implementation plan](docs/implementation-plan.md) | Phased build checklist for Wave 1 (Launch MVP) and Wave 2 (Pre-Showing Polish)    |
| [Post-MVP roadmap](docs/roadmap.md)                | Opening-weekend extras, Reels export, face landmarks, and multi-theme drops       |
| [Session handoff](docs/handoff.md)                 | Active development snapshot, conventions, and immediate next steps                |
| [References](docs/references.md)                   | Product inspiration and open-source photobooth reference links                    |
| [Repository instructions](AGENTS.md)               | Architectural invariants and coding guidelines for contributors and coding agents |

## Ownership and license

DOOMBOOTH is created and maintained by [Nomer Israel (`nmrisrl11`)](https://github.com/nmrisrl11).

Source code is licensed under the [MIT License](LICENSE). Third-party packages and fonts are governed by their respective upstream licenses.
