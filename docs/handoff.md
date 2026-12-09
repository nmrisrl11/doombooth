# DOOMBOOTH — Session Handoff

> Context snapshot for starting a fresh conversation focused on **Step 2 Studio Review/Polish**, **Optional History API Routing**, and **Wave 1 Vercel Deploy**.
>
> **Updated:** 2026-12-09  
> **Repository:** `https://github.com/nmrisrl11/doombooth` (`main`)  
> **Target Release Window:** Wave 1 MVP live by **Dec 11, 2026** · Wave 2 polish by **Dec 14–15, 2026** (ahead of _Avengers: Doomsday_ opening Dec 16–18, 2026).

---

## 1. Completed & Verified (Phases 0–5 + Landing, Capture & Studio Redesigns)

All checks pass with **0 errors & 0 warnings** (`npm.cmd run typecheck`, `npm.cmd run lint:all`, `npm.cmd run format:check`, `npm.cmd run test` — `22/22` tests, `npm.cmd run build`):

- **Core Engine & `ThemePack` (`src/lib/`, `src/store/`, `src/themes/`):**
  - `src/themes/types.ts` + `src/lib/layouts.ts` (`strip-4` `600×1800`, `story-9-16` `1080×1920`, `poster-4-5` `1080×1350`, `grid-2-2` `1080×1080`, `suit-4-5` **Suit Up** `1080×1350` face-in-hole standee, `computeCoverCrop`, normalized `0..1` sticker geometry, and `PhotoTransform` face-fit clamping).
  - `src/store/booth-store.ts` (Zustand store with automatic `URL.revokeObjectURL` cleanup, `photoTransform` pan/zoom/tilt state for Suit Up mode, and sticker clamping/z-order).
  - `src/lib/filters.ts` (10 canvas filters: _Natural_, _Latverian Emerald_, _Brushed Chrome_, _Incursion Glitch_, _IMAX Noir_, _Halftone Ink_, _Quantum Realm_, _Asgard Gold_, _Crimson Hex_, _Silver Age '64_).
  - `src/themes/doomsday/` (16 full-artwork Canvas 2D frames backed by optimized WebP artwork in `public/images/frames/` with adaptive footer legibility scrims + 46 original stickers across `Relics`, `Arcane FX`, and `Stamps` — 8 Relics upgraded to transparent die-cut WebP in `public/images/stickers/` with hybrid `imageSrc` + SVG fallback support + `suit.ts` signature **Armored Emerald Cloak** SVG cutout with hybrid `imageSrc` upgrade slot).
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
- **Redesigned Landing Page, Navbar & Footer (Approved & Verified):**
  - Optimized WebP artwork in `public/images/` (`hero-backdrop.webp`, `sample-portrait.webp`).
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

1. **Image-Gen Quota Follow-Up — High-Res Suit Up Artwork, Dedicated Suit Up Flow & Remaining Die-Cut WebP Stickers:**
   - **Suit Up Mode — Next-Pass Spec (Pending High-Res Suit Assets):**
     - **Streamlined Suit Up Studio (Implemented):** When `suit-4-5` (**Suit Up**) is selected, `src/lib/renderer.ts` renders watermark-only (`DOOMBOOTH · doombooth.vercel.app`, skipping frames, filters, stickers, and stamps), and `src/components/studio/studio-view.tsx` shows a focused Suit Up Face Fit inspector instead of the 4-tab tool dock.
     - **High-Quality Suit & Matching Backdrop Assets (Pending Image-Gen Quota):** Replace the temporary vector placeholder in `src/themes/doomsday/suit.ts` once image generation resets (or final cinema-grade suit assets are prepared with proper licensing/disclaimer). Each Suit Up option should include a high-resolution, realistic armored suit cutout **and** a matching cinematic backdrop (`public/images/suits/*.webp`), rather than a simplified vector silhouette.
     - **Asset Replacement Checklist:** Once final suit assets are ready, set `imageSrc` on `DOOMSDAY_SUIT_TEMPLATE` in `src/themes/doomsday/suit.ts` (hybrid loader is already wired in `src/lib/renderer.ts` and `src/components/landing/formats-section.tsx`) and add a suit/backdrop selector inside the Suit Up inspector if multiple outfits are added.
   - **Frame Backdrops (16/16 complete):** **Star-Spangled Steel** (`public/images/frames/star-steel-backdrop.webp`) is now generated, WebP-optimized, wired into `src/themes/doomsday/frames.ts`, and verified in `tests/theme-pack.test.ts`.
   - **Hybrid Sticker Engine (complete):** `imageSrc?: string` is wired into `StickerDefinition` (`src/themes/types.ts`), cached in `src/lib/renderer.ts` with SVG fallback, and rendered in `stickers-panel.tsx` and `sticker-overlay.tsx`.
   - **Relics Completed (8/16 live in `public/images/stickers/*.webp`):** `star-shield`, `storm-hammer`, `stormbreaker-axe`, `monarch-mask`, `emerald-hood`, `time-amulet`, `ten-rings-relic`, `kinetic-ace`.
   - **Remaining Relics to generate (8 — currently using crisp SVG fallback):** `adamantium-claws` (Wolverine Adamantium Claws), `twin-katanas` (Deadpool Twin Katanas), `arc-core` (Arc Reactor), `cosmic-gauntlet` (Cosmic Gauntlet), `vibranium-claws` (Black Panther Claws), `web-emblem` (Spider-Man Mask), `fantastic-four-badge` (Fantastic 4 Crest), `psychic-helm` (Magneto Helm).
   - **Remaining Arcane FX to generate (10 — currently using crisp SVG fallback):** `optic-beam` (Cyclops Ruby-Quartz Laser), `sling-portal` (Doctor Strange Spark Portal), `emerald-runes` (Latverian Arcane Sigil), `crimson-hex` (Chaos Magic Orb), `thunder-bolt` (Asgardian Lightning), `kinetic-burst` (Gambit Magenta Explosion), `spider-sense` (Electric Tingle Arcs), `bifrost-flare` (Prismatic Starlight), `supernova-flame` (Human Torch Flame), `incursion-rift` (Dimensional Fracture).
   - _(Typographic **Stamps** (18) remain crisp inline SVGs. Optional before deploy: generate `public/og-image.jpg` `1200×630` social share card.)_
2. **Optional Lightweight History API Routing:**
   - Sync `step` with `window.history.pushState` / `popstate` (`/`, `/capture`, `/studio`) using the existing SPA rewrites in `vercel.json` so browser Back/Forward buttons navigate cleanly between views.
3. **Wave 1 Final Verification & Vercel Deploy:**
   - Run full quality gate (`typecheck`, `lint:all`, `format:check`, `test`, `build`).
   - Deploy to Vercel (`doombooth.vercel.app`) and test live on mobile HTTPS hardware (iOS Safari + Android Chrome camera, touch gestures, and Web Share API).

---

## 4. Suggested First Prompt for the New Conversation

> `/load-project-context` and read `docs/handoff.md`. Landing and Capture are polished and pushed — let's review and polish **Step 2 (Studio)** next, optionally wire lightweight History API routing, and prep Wave 1 deploy.
