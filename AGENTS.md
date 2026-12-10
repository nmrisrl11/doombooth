# DOOMBOOTH — Agent Instructions (`AGENTS.md`)

> **DOOMBOOTH** is a 100% client-side, Doomsday-inspired browser photobooth built with React, Vite, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), Zustand, and the HTML5 Canvas 2D API.
>
> **Tagline:** _Step into the Incursion._

---

## Documentation Map

Read the relevant doc before scaffolding or implementing any feature:

| Document                      | Purpose                                                                                                                               |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| `docs/brand.md`               | Brand identity, naming, voice, microcopy, fan-made legal notice, and icon asset inventory                                             |
| `docs/design-system.md`       | Dark-first Obsidian/Emerald palette tokens, typography (`Oswald`, `Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`), canvas presets    |
| `docs/architecture.md`        | Tech stack, 2-step flow (+ `DEFAULT_ENTRY_STEP` toggle), folder structure, `ThemePack` contract, Canvas 2D & sticker coordinate model |
| `docs/r2-storage.md`          | Cloudflare R2 bucket setup (`doombooth-assets.nmrisrl.dev`), CORS policy for Canvas 2D, asset sync scripts, and SW caching            |
| `docs/mvp.md`                 | Wave 1 MVP scope, capture/upload modes, starter frames & SVG stickers, out-of-scope boundaries, and acceptance criteria               |
| `docs/implementation-plan.md` | Phased implementation checklist for Wave 1 (Launch MVP) and Wave 2 (Pre-Showing Polish)                                               |
| `docs/roadmap.md`             | Post-MVP roadmap (opening-weekend extras, GIF/Reels export, face landmarks, multi-theme drop engine)                                  |
| `docs/references.md`          | Product inspiration (Stripori) and open-source GitHub photobooth reference repositories                                               |

---

## Core Architectural Rules

1. **100% Client-Side & Privacy-First:**
   - Zero backend servers, zero user accounts, and zero photo uploads to external storage.
   - Camera capture (`getUserMedia`), photo uploads, filtering, sticker transforms, and PNG exports run strictly in the user's browser.
   - Always gracefully fall back to **Upload Photo** when camera access is denied, unavailable, or unsupported.

2. **Strict Separation Between Engine & `ThemePack`:**
   - Although v1.0 is 100% Doomsday-branded on the surface, keep all theme assets, frames, filters, watermarks, and SVG stickers encapsulated inside `src/themes/doomsday/` conforming to `src/themes/types.ts`.
   - Never hardcode Doomsday-specific strings or SVGs inside generic capture, layout, or export engine modules (`src/lib/`, `src/hooks/`).
   - Keep `DEFAULT_ENTRY_STEP` (`"hero" | "capture"`) configurable in `src/config/app.ts` so switching `/` directly to Step 1 (`Direct to Booth`) is a one-line change.

3. **Deterministic Canvas 2D Export Invariants (Never Break These):**
   - Never use DOM screenshot libraries (`html2canvas`, `dom-to-image`) for final export — always render exports deterministically through `src/lib/renderer.ts` using the HTML5 `<canvas>` 2D API.
   - Await `document.fonts.ready` before drawing text onto the export canvas so bundled `@fontsource` fonts never fall back to system fonts.
   - Store placed sticker positions in **normalized canvas coordinates** (`x`, `y` in `0..1`, `scale` relative to canvas width, `rotation` in degrees, `flipX`) so the interactive Pointer Events overlay matches the exported PNG pixel-for-pixel at full resolution (`600×1800`, `1080×1920`, `1080×1350`, `1080×1080`).
   - Respect mirror flip consistency: if front-camera preview is mirrored, apply the same horizontal transform when capturing the frame.

4. **Original Fan-Made Assets Only:**
   - All Wave 1 stickers and frames must be original, crisp custom SVGs (no copyrighted Marvel/Disney logos, studio marks, or movie stills).
   - Preserve the unobtrusive fan-made disclaimer and privacy note in the app footer.

5. **UI, Accessibility & Styling Conventions:**
   - **Dark-first tactical aesthetic:** Use the Obsidian (`#070A09`), Gunmetal (`#111715`), Forged Silver (`#CBD5E1`), and Latverian Emerald (`#16A34A` / `#22C55E`) tokens defined in `docs/design-system.md`.
   - **Lucide icons:** Always import with the `Icon` suffix (e.g., `CameraIcon`, `UploadIcon`, `DownloadIcon`, `Share2Icon`, `RotateCwIcon`, `Trash2Icon`).
   - **WCAG AA contrast:** Keep readable text at full `text-muted-foreground` or stronger; avoid sub-AA opacity modifiers on body/helper text.
   - **Restrained, battery-friendly motion:** Fast transitions (`150–220ms` ease-out), exact CSS properties (never `transition-all`), respect `prefers-reduced-motion`, and avoid heavy continuous animations while live camera capture is active.
   - **CSS organization:** Keep `src/styles/` modular (`tokens.css`, `base.css`, `scrollbars.css`, `booth.css`) imported from `src/index.css`.

6. **DX & Quality Guardrails:**
   - Use `npm` as the package manager.
   - Lint & format with **OXC** (`npm run lint`, `npm run format:check`), lint Tailwind classes with **`tailwind-lint`** (`npm run lint:tailwind`), typecheck with `npm run typecheck`, and unit test layout geometry, crop math, and theme configs with **Vitest** (`npm run test`).
