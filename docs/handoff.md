# DOOMBOOTH — Session Handoff

> Context snapshot for starting a fresh conversation focused on **Wave 1 Vercel Deploy**, **Mobile HTTPS Hardware QA**, and optional **Wave 2 Polish** (3rd Suit Up standee _Sanctum Mystic Cloak_, Cinema Ticket Stamp, GIF export).
>
> **Updated:** 2026-12-10  
> **Repository:** `https://github.com/nmrisrl11/doombooth` (`main`)  
> **Target Release Window:** Wave 1 MVP live by **Dec 11, 2026** · Wave 2 polish by **Dec 14–15, 2026** (ahead of _Avengers: Doomsday_ opening Dec 16–18, 2026).

---

## 1. Completed & Verified (Phases 0–5 + Landing, Capture & Studio Redesigns)

All checks pass with **0 errors & 0 warnings** (`npm.cmd run typecheck`, `npm.cmd run lint:all`, `npm.cmd run format:check`, `npm.cmd run test` — `28/28` tests across 6 test files, `npm.cmd run build`):

- **Core Engine & `ThemePack` (`src/lib/`, `src/store/`, `src/themes/`):**
  - `src/themes/types.ts` + `src/lib/layouts.ts` (`strip-4` `600×1800`, `story-9-16` `1080×1920`, `poster-4-5` `1080×1350`, `grid-2-2` `1080×1080`, `suit-4-5` **Suit Up** `1080×1350` face-in-hole standee, `computeCoverCrop`, normalized `0..1` sticker geometry, and `PhotoTransform` face-fit clamping).
  - `src/store/booth-store.ts` (Zustand store with synchronous initial route hydration via `getInitialBoothStep()`, automatic `URL.revokeObjectURL` cleanup, `suitId` variant selection, `photoTransform` pan/zoom/tilt state for Suit Up mode, and sticker clamping/z-order).
  - `src/lib/routing.ts` + `src/hooks/use-history-routing.ts` (lightweight zero-dependency History API routing syncing Zustand `step` with `/`, `/capture`, `/studio`, `document.title`, Back/Forward `popstate`, landing hash preservation, and automatic `/studio` → `/capture` guard when photo slots are empty; architectural rationale vs. React Router / `nuqs` documented in `docs/architecture.md`).
  - `src/lib/filters.ts` (10 canvas filters: _Natural_, _Latverian Emerald_, _Brushed Chrome_, _Incursion Glitch_, _IMAX Noir_, _Halftone Ink_, _Quantum Realm_, _Asgard Gold_, _Crimson Hex_, _Silver Age '64_).
  - `src/themes/doomsday/` (16 full-artwork Canvas 2D frames backed by optimized WebP artwork in `public/images/frames/` with adaptive footer legibility scrims + 46 original stickers across `Relics` (16), `Arcane FX` (12), and `Stamps` (18) — all **28/28** Relic & Arcane FX stickers live as borderless transparent WebPs in `public/images/stickers/` with hybrid `imageSrc` + SVG fallback support + `suit.ts` with 2 cinema-grade Suit Up standees: **Armored Emerald Cloak** (`public/images/suits/monarch-suit.webp`) and **Sovereign White Cloak** (`public/images/suits/sovereign-white-suit.webp`) wired to a Multi-Suit Switcher in `SuitUpInspector`).
  - `src/lib/canvas-utils.ts` (shared `traceRoundedRect` & `loadDecodedImage`) + `src/lib/svg-loader.ts` (cached UTF-8 data-URL SVG loader) + `src/lib/renderer.ts` (deterministic HTML5 `<canvas>` 2D compositor & PNG exporter with cached backdrop loader, `slotRadiusOverride`, `document.fonts.ready`, `AbortSignal`, and `scheduler.yield()` fallback).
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
  - Discovery & metadata: `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`, updated `public/site.webmanifest`, canonical URL, `robots` meta, `author`/`keywords`, linked Schema.org JSON-LD (`WebSite` → `WebApplication`), hero font `<link rel="preload">` (`Oswald` + `Plus Jakarta Sans`), semantic `<main class="startup-intro">` inside `#root`, and delayed Obsidian/Emerald `#startup-screen` (`src/styles/startup.css`) in `index.html`, plus `Cache-Control` & `Content-Type` headers in `vercel.json`.
  - WCAG 2.1 AA & zero-CLS audit: Skip-to-main-content link (`#main-content`), route-level `sr-only` `<h1>` headings on `/capture` and `/studio`, `aria-labelledby` landmarks, link `title` attributes, `aria-hidden="true"` on decorative mockup images, and explicit `width`/`height` + CSS `aspect-ratio` on all `loading="lazy"` images (0 Chrome DevTools lazy-image warnings).
- **Redesigned Landing Page, Navbar & Footer (Approved & Verified):**
  - Optimized WebP artwork in `public/images/` (`hero-backdrop.webp`, `sample-portrait.webp`) and optimized `1200×630` OpenGraph / Twitter social share card (`public/og-image.jpg`, `131.7 KB` progressive JPEG) wired with absolute HTTPS `og:image` / `twitter:image` meta tags in `index.html`.
  - `src/components/layout/booth-header.tsx` (docked transparent top bar on Hero morphing smoothly into a centered frosted floating capsule on scroll with `Formats · Stickers · Privacy` + `Open Booth` CTA, inspired by `nmrisrl-v4`/`threadfx`, with compact mobile dropdown and `01 CAPTURE / 02 STUDIO` stepper inside Booth steps), `privacy-dialog.tsx`, and `booth-footer.tsx` (compact 2-row colophon with Back-to-Top button).
  - `src/components/landing/` (`landing-page.tsx`, full-bleed `hero-section.tsx` with bottom scroll cue, interactive 2×2 Grid `sample-strip-preview.tsx` with manual frame switching, shutter flash & orbiting die-cut Relic stickers, `formats-section.tsx` with layered comic atmosphere, elevated `#1a221f` cards & pure-CSS `:has()` sibling hover dimming, and `stickers-playground-section.tsx` full-width bounded 1:1 Pointer Events draggable Relics & Stamps playground).
  - Plain low-opacity dark backdrops (zero `backdrop-blur`) across `dialog.tsx` and mobile menu overlays; geometry-matched darkroom skeletons in `src/components/layout/view-fallback.tsx` for zero-CLS lazy transitions into Capture and Studio.
  - Instant top-of-page scroll reset + stale hash cleanup on `step` transitions in `src/App.tsx`.
- **Redesigned Step 1 Capture & Upload (Approved & Verified):**
  - `src/components/capture/layout-selector.tsx`: `ToggleGroup` with proportional wireframe format glyphs (`4-Cut`, `9:16`, `4:5`, `2×2`) inside a unified full-width Format bar with live canvas dimensions.
  - `src/components/capture/capture-view.tsx` + `camera-stage.tsx` + `upload-dropzone.tsx`: Equal-height 2-column cards (`lg:items-stretch`), contextual `Live Camera / Upload Photo` `Tabs` docked inside the left stage header, clean unobstructed viewfinder, solid darkroom upload surface (no dashed border), **Manual (default, single-shot auto-advance) / Auto** capture pace toggle, zero-CLS centered shutter deck (`Cancel` only during countdown/auto sequences), and unified flat active pill styling (`border-white/15 bg-surface-elevated text-foreground`, zero drop shadow).
  - `src/components/capture/slot-strip.tsx`: Spacious `grid-cols-2` Film Roll inside a structured `Card` with single top-left slot indices, non-scaling slot selection (zero click shift), zero-CLS `Clear all` in the header, and compact `Tooltip`-wrapped overlay Replace/Clear actions.
- **Redesigned Step 2 Studio (Approved & Verified):**
  - `src/components/studio/studio-view.tsx`: Equal-height 2-card darkroom layout matching Capture (`lg:items-stretch`), recessed `Retake | New Booth` header well, mono format readout, matte obsidian concentric proof well with crisp `ring-1 ring-white/10` sharp print edges (zero drop shadow, zero corner clipping), and anchored `Share` + `Preview & Save` footer.
  - `src/components/studio/studio-tool-dock.tsx` + `src/components/studio/panels/` (`frames-panel.tsx`, `filters-panel.tsx`, `stickers-panel.tsx`, `stamp-panel.tsx`): Theme-agnostic concentric `TabsList` (`16 → 10 → 6px`), `ScrollArea` body with custom obsidian/emerald scrollbars, 2-column edge-to-edge artwork Frame cards (16 frames with focal crops), 2-column live photo contact-sheet Filters (10 grades), concentric `Relics | Arcane FX | Stamps` Sticker grid (46 original stickers with hybrid WebP/SVG support and faded radial dot-pattern card backgrounds) with zero-CLS `Clear all`, and structured Stamp panel with editable **Main Title** (`DOOMSDAY` default), editable **Sub-Stamp**, 16 movie/multiverse quick presets, and a subtle fixed bottom-edge site watermark (`DOOMBOOTH · doombooth.vercel.app`).
  - `src/components/studio/export-preview-dialog.tsx`: Pre-download **Final Print Preview** modal showing the flattened full-res PNG (clears revoked snapshot on close for clean re-open loading state) with conditional `Fit` (zero scrollbar) vs `Inspect 100%` (2D `ScrollArea`) toggle, recessed `Back to Edit | Inspect 100%` left well, and instant `Share` / `Download PNG` reusing the rendered Blob.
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

1. **Trigger Manual Vercel Redeploy & Live Verification:**
   - Trigger a manual production deploy on Vercel (`doombooth.vercel.app`, where auto-deploy is currently disabled) so `public/og-image.jpg`, `llms.txt`, `robots.txt`, `sitemap.xml`, JSON-LD, and the A11Y/CLS fixes go live.
   - Verify live endpoints (`/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/site.webmanifest`, `/og-image.jpg`) and run **Mobile HTTPS Hardware QA** (iOS Safari + Android Chrome camera, mirror parity, touch gestures, Multi-Suit Switcher, History Back/Forward, Web Share API, and OG card unfurl).
2. **Optional Wave 2 Additions (Dec 12–15):**
   - **Suit Up Standee Roster (2/5 live, 3/5 planned — original fan-made hooded/high-collared/open-neck cutouts in `src/themes/doomsday/suit.ts`; Multi-Suit Switcher supports 2+ suits automatically):**
     - [x] **Armored Emerald Cloak** (`public/images/suits/monarch-suit.webp`) — Heavy Latverian emerald hood & cloak, brushed titanium pauldrons, forged silver clasps, obsidian citadel backdrop.
     - [x] **Sovereign White Cloak** (`public/images/suits/sovereign-white-suit.webp`) — _Comic / Secret Wars royal variant:_ Heavy woven ivory-white hood & cloak, brushed platinum-silver & burnished-gold shoulder armor, ornate gold chain clasps, dramatic dark marble & starlight hall backdrop.
     - [ ] **Sanctum Mystic Cloak** (`public/images/suits/sanctum-mystic-suit.webp`) — _Sorcerer / Multiverse faction vibe:_ Heavy textured crimson-burgundy high-collared levitating cloak, dark navy-obsidian layered mystic robes, weathered antique bronze amulet at the chest, moody candlelit sanctum backdrop.
     - [ ] **Vibranium Stealth Armor** (`public/images/suits/vibranium-stealth-suit.webp`) — _Wakanda / Tactical Hero faction vibe:_ Matte-obsidian woven carbon-titanium chest & shoulder armor, forged silver ceremonial claw-collar accents, subtle violet kinetic seam glow, moody dark citadel backdrop.
     - [ ] **Multiverse Flight Suit** (`public/images/suits/multiverse-flight-suit.webp`) — _Fantastic / Cosmic Explorer faction vibe:_ Textured deep-cobalt & matte-white ribbed tactical flight suit with brushed titanium collar hardware and a cosmic observatory backdrop.
   - **Wave 2 Features (`docs/implementation-plan.md`):** Cinema Ticket Stamp overlay (`IMAX · DEC 16 · ROW / SEAT`), animated 4-Cut GIF / Boomerang export (`gifenc`), muteable Web Audio countdown & shutter SFX, and PWA offline support.

---

## 4. Suggested First Prompt for the New Conversation

> `/load-project-context` and read `docs/handoff.md`. Wave 1 MVP plus full SEO (`llms.txt`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, JSON-LD) and WCAG/A11Y polish are pushed — let's verify the live Vercel deployment or start on Wave 2 (**Sanctum Mystic Cloak**, **Cinema Ticket Stamp**, **GIF export**, **Web Audio SFX**, or **PWA offline caching**).
