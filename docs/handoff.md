# DOOMBOOTH — Session Handoff

> Context snapshot for starting a fresh conversation focused on **Mobile HTTPS Hardware QA** and **Pre-Launch Ops** (all Wave 1, Wave 2, download analytics, and DRY/SRP/SEO/A11Y audit work complete).
>
> **Updated:** 2026-12-10  
> **Repository:** `https://github.com/nmrisrl11/doombooth` (`main`)  
> **Target Release Window:** Wave 1 MVP live by **Dec 11, 2026** · Wave 2 polish by **Dec 14–15, 2026** (ahead of _Avengers: Doomsday_ opening Dec 16–18, 2026).

---

## 1. Completed & Verified (Phases 0–5 + Landing, Capture & Studio Redesigns)

All checks pass with **0 errors & 0 warnings** (`npm.cmd run typecheck`, `npm.cmd run lint:all`, `npm.cmd run format:check`, `npm.cmd run test` — `63/63` tests across 13 test files, `npm.cmd run build`):

- **Core Engine & `ThemePack` (`src/lib/`, `src/store/`, `src/themes/`):**
  - `src/themes/types.ts` + `src/lib/layouts.ts` (`strip-4` `600×1800`, `story-9-16` `1080×1920`, `poster-4-5` `1080×1350`, `grid-2-2` `1080×1080`, `suit-4-5` **Suit Up** `1080×1350` face-in-hole standee, `computeCoverCrop`, normalized `0..1` sticker geometry, and `PhotoTransform` face-fit clamping).
  - `src/store/booth-store.ts` (Zustand store with synchronous initial route hydration via `getInitialBoothStep()`, automatic `URL.revokeObjectURL` cleanup, `suitId` variant selection, `photoTransform` pan/zoom/tilt state for Suit Up mode, and sticker clamping/z-order).
  - `src/lib/routing.ts` + `src/hooks/use-history-routing.ts` (lightweight zero-dependency History API routing syncing Zustand `step` with `/`, `/capture`, `/studio`, and unknown paths → `not-found` while preserving the URL bar, `document.title`, Back/Forward `popstate`, landing hash preservation, and automatic `/studio` → `/capture` guard when photo slots are empty; architectural rationale vs. React Router / `nuqs` documented in `docs/architecture.md`).
  - `src/lib/filters.ts` (10 canvas filters: _Natural_, _Latverian Emerald_, _Brushed Chrome_, _Incursion Glitch_, _IMAX Noir_, _Halftone Ink_, _Quantum Realm_, _Asgard Gold_, _Crimson Hex_, _Silver Age '64_).
  - `src/themes/doomsday/` (16 full-artwork Canvas 2D frames backed by optimized WebP artwork on Cloudflare R2 with adaptive footer legibility scrims + 54 original stickers across `Relics` (19 — including wearable Tactical Visor & 3D Cinema Glasses), `Arcane FX` (12), and `Stamps` (23 — including DOOMSDAY Title, Opening Night '26, No Spoilers, Survived Incursion & Earth-616 Variant) — **36** die-cut transparent WebP stickers live on R2 with hybrid `imageSrc` + SVG fallback support + `suit.ts` with **8 cinema-grade `1080×1350` Suit Up standees** ordered as 6 hooded cloaks + 2 open-neck hero suits: **Armored Emerald Cloak**, **Sovereign White Cloak**, **Sanctum Mystic Cloak**, **Coven Crimson Cloak**, **Coven Indigo Cloak**, **Coven Emerald Cloak**, **Vibranium Stealth Armor**, and **Multiverse Flight Suit**, wired to a scrollable `2×4` Multi-Suit Switcher and toggleable `Title | Emblem | Off` Poster Badge in `SuitUpInspector`).
  - `src/lib/canvas-utils.ts` (shared `traceRoundedRect` & CORS-safe `loadDecodedImage` with `crossOrigin = "anonymous"`) + `src/lib/svg-loader.ts` (cached UTF-8 data-URL SVG loader) + `src/lib/renderer.ts` (deterministic HTML5 `<canvas>` 2D compositor & PNG exporter with cached backdrop loader, `slotRadiusOverride`, `document.fonts.ready`, `AbortSignal`, and `scheduler.yield()` fallback).
- **Cloudflare R2 Asset Delivery, Code Splitting & Offline PWA Caching (`docs/r2-storage.md`):**
  - `src/lib/assets.ts` + `src/lib/asset-versions.ts` + `src/vite-env.d.ts`: Routes all 60 R2-managed WebPs (`16` frames, `36` stickers, `8` suits) to `VITE_R2_ASSETS_URL` (`https://doombooth-assets.nmrisrl.dev`) with `?v=<sha256-8>` cache busting and automatic local `/images/*` fallback when unset; keeps `hero-backdrop.webp` and `sample-portrait.webp` same-origin local for fast LCP.
  - `scripts/optimize-assets.py` + `scripts/sync-r2.py` (`assets:optimize`, `assets:sync-r2`, `assets:sync-versions`): Synced all 60 optimized WebPs to `doombooth-assets` with `Cache-Control: public, max-age=31536000, immutable`, verified byte-for-byte via `--verify-cdn`, and untracked migrated tiers from Git (`.gitignore`) while stripping them from `dist/` when `VITE_R2_ASSETS_URL` is configured.
  - `vite.config.ts` + `scripts/offline-build.ts` + `scripts/offline-worker.js` + `src/lib/offline-app.ts`: Vendor `codeSplitting` (`react`, `radix`, `icons`, `state`), automatic `<link rel="preconnect">` to R2, and production `/sw.js` precaching core chunks (including lazy `gifenc` for first-use offline GIF export), 4 Latin `.woff2` fonts, local landing images, and core install icon, plus on-demand runtime caching and Cache-First CORS caching for immutable R2 assets.
  - Runtime memory & analytics polish: Immediate offscreen `<canvas>` buffer release (`canvas.width = 0; canvas.height = 0` in `src/lib/renderer.ts`, `src/lib/gif-exporter.ts`, and `src/hooks/use-camera.ts`), LRU-bounded decoded image caches (`12` photos / `8` backdrops / `24` stickers in `src/lib/renderer.ts`), unmount-safe 4s Blob URL revocation (`src/hooks/use-share.ts`), `@vercel/analytics/react` wired in `src/main.tsx` + privacy-safe aggregate export tracking (`trackBoothExport` in `src/lib/analytics.ts`), and root MIT `LICENSE`.
- **CI/CD, Git Hooks & Core Unit Test Suite:**
  - `.github/workflows/ci.yml`: Parallel GitHub Actions workflow (`lint`, `format`, `typecheck`, `test`, `build`) with Node 24 npm caching and a gated `deploy` job that ships the prebuilt `.vercel/output` artifact to `doombooth.vercel.app` on `main` pushes (`vercel.json` sets `git.deploymentEnabled.main: false` to prevent duplicate deploys).
  - `lefthook.yml` + `scripts/install-git-hooks.mjs`: Parallel `pre-commit` (`oxlint`, `tailwind-lint`, `oxfmt` on staged files) and `pre-push` (`typecheck`, `test`) Git hooks.
  - Expanded Vitest suite to **63 tests across 13 files**, covering layouts, filters, canvas/CORS utils, Cinema Ticket Stub, Suit Up/store invariants, Web Audio SFX (`tests/booth-audio.test.ts`), GIF encoding (`tests/gif-exporter.test.ts`), and export analytics (`tests/analytics.test.ts`).
- **Capture, Upload & Export Hooks (`src/hooks/`, `src/lib/`):**
  - `src/hooks/use-camera.ts` (`getUserMedia`, facingMode, mirror parity on capture, request-ID race protection, strict track cleanup).
  - `src/hooks/use-capture-sequence.ts` (countdown timer, cancellation, Escape key, shutter flash, Manual/Auto multi-slot sequencing).
  - `src/lib/image-upload.ts` (client-side file decoder with Object URL cleanup on decode error).
  - `src/hooks/use-share.ts` (1-tap full-res PNG download + native `navigator.share({ files })` fallback).
- **Typography, `shadcn/ui` Primitives, Custom Icons & Base Styles:**
  - `Oswald Variable` (`@fontsource-variable/oswald`) display font across `src/main.tsx`, `src/styles/tokens.css`, `src/themes/doomsday/frames.ts`, and `BrandLogo`.
  - Dedicated Lucide-compatible custom icon system in `src/components/icons/` (`icon-base.tsx`, `brand-icons.tsx`, `booth-icons.tsx`, `index.ts`) providing 18 bespoke brand & booth outline icons (`BoothCameraIcon`, `BoothCameraOffIcon`, `StudioFramesIcon`, `StudioFiltersIcon`, `StudioRelicsIcon`, `StudioStampIcon`, `FormatsStripIcon`, `VaultShieldIcon`, `UploadTrayIcon`, `PrintProofIcon`, `ApertureSpinnerIcon`, `ExportPrintIcon`, `BoothShareIcon`, `ShutterTimerIcon`, `SwitchLensIcon`, `MirrorFlipIcon`, `LocalLensLockIcon`, `CanvasCoreIcon`) alongside Lucide micro-utility icons.
  - Installed & configured `shadcn/ui` (`radix-nova`): `alert`, `badge`, `button` (with `icon-sm`), `card`, `dialog`, `input`, `label`, `scroll-area`, `separator`, `slider`, `switch`, `tabs` (dark-only specificity cleaned up), `toggle`, `toggle-group`, `tooltip` (with `<TooltipProvider>` in `src/App.tsx`). _(Unused `sheet.tsx` removed.)_
  - Mobile-native CSS baseline + `scroll-behavior: smooth` + emerald `::selection` in `src/styles/base.css` and `src/styles/booth.css`.
- **SEO, Discovery, Hosting & WCAG/A11Y Polish:**
  - Discovery & metadata: `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`, updated `public/site.webmanifest`, canonical URL, `robots` meta, `author`/`keywords`, Google Search Console verification tag, extracted Schema.org JSON-LD (`src/seo/structured-data.json`, validated at `validator.schema.org`), hero font `<link rel="preload">` (`Oswald` + `Plus Jakarta Sans`), semantic `<main class="startup-intro">` inside `#root`, and an animated once-per-session camera-snap splash screen (`src/styles/startup.css` + `src/startup/splash-controller.js`, injected via `scripts/html-inject.ts` with preloaded `Oswald Variable` `@font-face` and zero layout shift), plus `Cache-Control` & `Content-Type` headers in `vercel.json`.
  - WCAG 2.1 AA & zero-CLS audit: Skip-to-main-content link (`#main-content`), route-level `sr-only` `<h1>` headings on `/capture` and `/studio`, `aria-labelledby` landmarks, link `title` attributes, `aria-hidden="true"` on decorative mockup images, and explicit `width`/`height` + CSS `aspect-ratio` on all `loading="lazy"` images (0 Chrome DevTools lazy-image warnings).
- **Redesigned Landing Page, Navbar & Footer (Approved & Verified):**
  - Optimized WebP artwork in `public/images/` (`hero-backdrop.webp`, `sample-portrait.webp`) and evergreen `1200×630` OpenGraph / Twitter social share card (`public/og-image.jpg`, `139.4 KB` progressive JPEG with Format Wireframe Strip) wired with concise, count-free HTTPS OG/Twitter meta tags in `index.html`.
  - `src/components/layout/booth-header.tsx` (docked transparent top bar on Hero morphing smoothly into a centered frosted floating capsule on scroll with `Formats · Stickers · Privacy` + `Open Booth` CTA, inspired by `nmrisrl-v4`/`threadfx`, with compact mobile dropdown and `01 CAPTURE / 02 STUDIO` stepper inside Booth steps), `privacy-dialog.tsx`, and `booth-footer.tsx` (compact 2-row colophon with Back-to-Top button).
  - `src/components/landing/` (`landing-page.tsx`, full-bleed `hero-section.tsx` with bottom scroll cue, interactive 2×2 Grid `sample-strip-preview.tsx` with manual frame switching, shutter flash & orbiting die-cut Relic stickers, `formats-section.tsx` with layered comic atmosphere, flat elevated `#1a221f` cards with crisp border highlight & inner mockup hover tilt, and `stickers-playground-section.tsx` full-width bounded 1:1 Pointer Events draggable Relics & Stamps playground).
  - Plain low-opacity dark backdrops (zero `backdrop-blur`) across `dialog.tsx` and mobile menu overlays; geometry-matched darkroom skeletons in `src/components/layout/view-fallback.tsx` for zero-CLS lazy transitions into Capture and Studio.
  - Dedicated comic-book 404, Empty, and Error UI states in `src/components/states/` (`state-primitives.tsx`, `not-found-view.tsx`, `empty-state.tsx`, `error-state.tsx`, `app-error-boundary.tsx`) wired across `App`, `CameraStage`, `StudioView`, `ExportPreviewDialog`, and `StickersPanel` with full-bleed comic splashes, WCAG 2.1 AA landmarks/roles, and single-focus CTA hierarchy.
  - Instant top-of-page scroll reset + stale hash cleanup on `step` transitions in `src/App.tsx`.
- **Redesigned Step 1 Capture & Upload (Approved & Verified):**
  - `src/components/capture/layout-selector.tsx`: `ToggleGroup` with proportional wireframe format glyphs (`4-Cut`, `9:16`, `4:5`, `2×2`) inside a unified full-width Format bar with live canvas dimensions.
  - `src/components/capture/capture-view.tsx` + `camera-stage.tsx` + `upload-dropzone.tsx`: Equal-height 2-column cards (`lg:items-stretch`), contextual `Live Camera / Upload Photo` `Tabs` docked inside the left stage header, clean unobstructed viewfinder, solid darkroom upload surface (no dashed border), **Manual (default, single-shot auto-advance) / Auto** capture pace toggle, zero-CLS centered shutter deck (`Cancel` only during countdown/auto sequences), and unified flat active pill styling (`border-white/15 bg-surface-elevated text-foreground`, zero drop shadow).
  - `src/components/capture/slot-strip.tsx`: Spacious `grid-cols-2` Film Roll inside a structured `Card` with single top-left slot indices, non-scaling slot selection (zero click shift), zero-CLS `Clear all` in the header, and compact `Tooltip`-wrapped overlay Replace/Clear actions.
- **Redesigned Step 2 Studio (Approved & Verified):**
  - `src/components/studio/studio-view.tsx`: Equal-height 2-card darkroom layout matching Capture (`lg:items-stretch`), recessed `Retake | New Booth` header well, mono format readout, matte obsidian concentric proof well with crisp `ring-1 ring-white/10` sharp print edges (zero drop shadow, zero corner clipping), and anchored `Share` + `Preview & Save` footer.
  - `src/components/studio/studio-tool-dock.tsx` + `src/components/studio/panels/` (`frames-panel.tsx`, `filters-panel.tsx`, `stickers-panel.tsx`, `stamp-panel.tsx`): Theme-agnostic concentric `TabsList` (`16 → 10 → 6px`), `ScrollArea` body with custom obsidian/emerald scrollbars, 2-column edge-to-edge artwork Frame cards (16 frames with focal crops), 2-column live photo contact-sheet Filters (10 grades), concentric `Relics | Arcane FX | Stamps` Sticker grid (54 original stickers with hybrid WebP/SVG support and faded radial dot-pattern card backgrounds) with zero-CLS `Clear all`, and structured Stamp panel with editable **Main Title** (`DOOMSDAY` default), editable **Sub-Stamp**, 16 movie/multiverse quick presets, a draggable/resizable/rotatable **Cinema Ticket Stub** (`src/lib/ticket-stamp.ts`, `IMAX`/`DOLBY`/`3D`/`SCREENX`/`2D`, custom date, row, seat & screen with 1:1 normalized Canvas 2D export parity), and a subtle fixed bottom-edge site watermark (`DOOMBOOTH · doombooth.vercel.app`).
  - `src/components/studio/export-preview-dialog.tsx` + `src/components/studio/export-inspector-panel.tsx` + `src/hooks/use-pan-inspect.ts` + `src/lib/gif-exporter.ts`: Split 2-column **Final Print Preview** modal (clean header with `×` close button, unobstructed obsidian proof well on the left, dedicated right Export Inspector with `Static PNG | Animated GIF` toggle for multi-photo layouts, **Loop / Boomerang** + **Fast / Normal / Slow** GIF controls, **Fit View / Inspect 100%** with GPU-composited 1:1 drag-to-pan and auto-hiding pan hint, output spec readout, polite `aria-live` export confirmation, and grouped `Download` + `Share` actions).
  - `src/lib/booth-audio.ts`: Zero-asset Web Audio API synthesizer for countdown ticks (`660 Hz` / `880 Hz`) and two-stage mechanical shutter SFX, wired to `useCaptureSequence` and a persistent mute toggle in `CameraStage`.
  - `src/components/studio/sticker-overlay.tsx`: Direct-DOM 1:1 Pointer Events drag/scale/rotate with normalized `0..1` coordinates.

---

## 2. Locked-In Preferences & Conventions

1. **Display Font:** `Oswald Variable` uppercase condensed for headings/wordmark (`Cinzel` for regal poster frames, `Plus Jakarta Sans` for UI, `JetBrains Mono` for specs/metadata).
2. **Design Direction (Anti-AI-Slop):**
   - No unnecessary decorative eyebrow pills/badges or colored icons next to text links/helper rows.
   - Strong primary CTA focus (`Open Booth`, Shutter, `Continue to Studio`, `Save Image`) with unified flat elevated active pills (`border-white/15 bg-surface-elevated text-foreground`, **no drop shadows**, emerald accent strictly on active icons/glyphs).
   - Consistent CTA vocabulary (`Open Booth` everywhere — navbar, mobile capsule, hero, footer).
   - Proper concentric outer/inner border radii (`rounded-2xl` + `p-2` → `rounded-xl`) and equal-height paired cards (`lg:items-stretch`).
   - Utilize real `shadcn/ui` components rather than hand-rolled styled `<div>`s; when wrapping `ToggleGroupItem` in `TooltipTrigger asChild`, wrap the item in `<span className="inline-flex">` so Radix `data-state` attributes don't collide.
   - Disable drag/selection (`draggable={false} select-none pointer-events-none`) on decorative/preview images.
3. **Windows PowerShell Note:** Use `npm.cmd` and `npx.cmd` in PowerShell; when adding shadcn components that depend on `button`, pipe `"n" | npx.cmd shadcn@latest add ... -y` so existing `button.tsx` isn't overwritten, verify `cn` imports point to `@/lib/utils`, and remove any `dark:` specificity overrides in dark-only components.

---

## 3. Immediate Next Steps (Start Here in New Conversation)

1. **Pre-Launch Ops:**
   - GitHub Actions `CI & Deploy` (`doombooth.vercel.app`), Vercel Web Analytics, and Incognito Mobile Lighthouse (`ard-schema`, `cache-insight`, `label-content-name-mismatch`) are all verified passing.
   - Verify Google Search Console ownership + submit `/sitemap.xml` (scheduled Dec 11 after quota reset).
2. **Final Mobile QA Verification:**
   - Verified on iPhone installed PWA: camera switch/mirror, Web Audio SFX, 8-suit switcher + 2-finger pinch-zoom & twist-tilt, sticker/ticket touch, 100% pan inspect, PNG/GIF export, Web Share API, crisp `/icons/icon-192.png` navbar logo, zero-CLS strip preview & navbar, balanced Studio stage header, and OG card unfurl on X/Facebook/Telegram.
   - Re-check iPhone standalone PWA top status bar clearance (delete & re-add Home Screen icon once so iOS picks up `apple-mobile-web-app-status-bar-style="black"` + opaque sticky header) and rescan `opengraph.xyz` for the updated evergreen OG copy & `og-image.jpg`.

---

## 4. Suggested First Prompt for the New Conversation

> `/load-project-context` and read `docs/handoff.md`. All Wave 1, Wave 2, analytics, and final DRY/SRP/SEO/A11Y audit tasks are complete — let's handle any fixes found during Mobile HTTPS Hardware QA.
