# DOOMBOOTH — Session Handoff

> Context snapshot for starting a fresh conversation focused on **Capture & Studio UI/UX Redesign** and **Wave 1 Deploy**.
>
> **Updated:** 2026-12-08  
> **Repository:** `https://github.com/nmrisrl11/doombooth` (`main`)  
> **Target Release Window:** Wave 1 MVP live by **Dec 11, 2026** · Wave 2 polish by **Dec 14–15, 2026** (ahead of *Avengers: Doomsday* opening Dec 16–18, 2026).

---

## 1. Completed & Verified (Phases 0–5 + Landing Page Redesign)

All checks pass with **0 errors & 0 warnings** (`npm.cmd run typecheck`, `npm.cmd run lint:all`, `npm.cmd run format:check`, `npm.cmd run test` — `22/22` tests, `npm.cmd run build`):

- **Core Engine & `ThemePack` (`src/lib/`, `src/store/`, `src/themes/`):**
  - `src/themes/types.ts` + `src/lib/layouts.ts` (`strip-4` `600×1800`, `story-9-16` `1080×1920`, `poster-4-5` `1080×1350`, `grid-2-2` `1080×1080`, `computeCoverCrop`, normalized `0..1` sticker geometry).
  - `src/store/booth-store.ts` (Zustand store with automatic `URL.revokeObjectURL` cleanup and sticker clamping/z-order).
  - `src/lib/filters.ts` (5 canvas filters: *Natural*, *Latverian Emerald*, *Brushed Chrome*, *Incursion Glitch* RGB split + scanlines, *IMAX Noir*).
  - `src/themes/doomsday/` (5 Canvas 2D frames + 16 original custom SVG stickers across `masks`, `arcane`, `stamps`).
  - `src/lib/svg-loader.ts` (cached UTF-8 data-URL SVG loader) + `src/lib/renderer.ts` (deterministic HTML5 `<canvas>` 2D compositor & PNG exporter with `document.fonts.ready`, `AbortSignal`, and `scheduler.yield()` fallback).
- **Capture, Upload & Export Hooks (`src/hooks/`, `src/lib/`):**
  - `src/hooks/use-camera.ts` (`getUserMedia`, facingMode, mirror parity on capture, request-ID race protection, strict track cleanup).
  - `src/lib/image-upload.ts` (client-side file decoder with Object URL cleanup on decode error).
  - `src/hooks/use-share.ts` (1-tap full-res PNG download + native `navigator.share({ files })` fallback).
- **Typography, `shadcn/ui` Primitives & Base Styles:**
  - Replaced `Syne` with **`Oswald Variable`** (`@fontsource-variable/oswald`) across `src/main.tsx`, `src/styles/tokens.css`, `src/themes/doomsday/frames.ts`, and `BrandLogo`.
  - Installed & configured `shadcn/ui` (`radix-nova`): `badge`, `button` (with `icon-sm`), `card`, `dialog`, `separator`, `sheet`.
  - Added mobile-native CSS baseline + `scroll-behavior: smooth` (with `prefers-reduced-motion` fallback) + emerald `::selection` in `src/styles/base.css` and `src/styles/booth.css`.
- **Redesigned Landing Page, Navbar & Footer (Approved & Verified):**
  - Optimized WebP artwork in `public/images/` (`hero-backdrop.webp` `34.3 KB`, `sample-portrait.webp` `60.9 KB`).
  - `src/components/layout/booth-header.tsx` (top emerald hairline, clean `FORMATS / UPLOAD / PRIVACY` desktop links, `Open Booth` CTA, mobile `Sheet` drawer), `privacy-dialog.tsx`, and `booth-footer.tsx`.
  - `src/components/landing/` (`landing-page.tsx`, `hero-section.tsx`, adaptive `sample-strip-preview.tsx` with `order-1` horizontal filmstrip on mobile/tablet and vertical 4-Cut strip on desktop, and full-`min-h-dvh` `formats-section.tsx` with concentric cards & proportional live mockups).
- **Functional Step 1 & Step 2 Views (Lazy-Loaded in `src/App.tsx`):**
  - `src/components/capture/` (`capture-view.tsx`, `layout-selector.tsx`, `slot-strip.tsx`).
  - `src/components/studio/` (`studio-view.tsx`, `studio-tool-dock.tsx`, `sticker-overlay.tsx` with direct-DOM 1:1 Pointer Events drag/scale/rotate).

---

## 2. Locked-In Preferences & Conventions

1. **Display Font:** `Oswald Variable` uppercase condensed for headings/wordmark (`Cinzel` for regal poster frames, `Plus Jakarta Sans` for UI, `JetBrains Mono` for specs/metadata).
2. **Design Direction (Anti-AI-Slop):**
   - No unnecessary decorative eyebrow pills/badges or colored icons next to text links/helper rows.
   - Strong primary CTA focus (`Open Camera`) with understated secondary CTA (`Upload Photo`).
   - Proper concentric outer/inner border radii (`rounded-2xl` + `p-2` → `rounded-xl`) and seamless section transitions on `#070a09`.
   - Utilize real `shadcn/ui` components (`tabs`, `toggle-group`, `switch`, `input`, `tooltip`, `card`, `dialog`, `sheet`, etc.) rather than hand-rolled styled `<div>`s.
   - Disable drag/selection (`draggable={false} select-none pointer-events-none`) on decorative/preview images.
3. **Windows PowerShell Note:** Use `npm.cmd` and `npx.cmd` in PowerShell; when adding shadcn components that depend on `button`, pipe `"n" | npx.cmd shadcn@latest add ... -y` so existing `button.tsx` isn't overwritten, and verify `cn` imports point to `@/lib/utils`.

---

## 3. Immediate Next Steps (Start Here in New Conversation)

1. **Step 1 (Capture / Upload) & Step 2 (Studio) UI/UX Redesign:**
   - Review the user's manual testing findings on **Capture** (`src/components/capture/`) and **Studio** (`src/components/studio/`).
   - Upgrade both views to match the same theatrical, non-generic craft as the redesigned Landing Page — installing & composing proper `shadcn/ui` primitives (`tabs`, `toggle-group`, `switch`, `input`, `tooltip`, `alert`) where appropriate.
2. **Wave 1 Final Verification & Vercel Deploy:**
   - Run full quality gate (`typecheck`, `lint:all`, `format:check`, `test`, `build`).
   - Deploy to Vercel (`doombooth.vercel.app`) and test live on mobile HTTPS hardware (iOS Safari + Android Chrome camera, touch gestures, and Web Share API).

---

## 4. Suggested First Prompt for the New Conversation

> `/load-project-context` and read `docs/handoff.md`. The Landing Page, Navbar, and Footer redesign are complete — let's review and redesign **Step 1 (Capture/Upload)** and **Step 2 (Studio)** next using `shadcn/ui` and our design skills.
