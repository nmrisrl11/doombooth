# DOOMBOOTH — System Architecture

> Technical architecture, folder layout, `ThemePack` data contract, camera & canvas export pipeline, and developer tooling specification for **DOOMBOOTH**.

---

## 1. Tech Stack

- **Runtime & Build:** React 19, Vite 8, TypeScript 7, `npm`
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), shadcn/ui (`radix-nova` style, unified `radix-ui`), `lucide-react`, `tw-animate-css`
- **Typography:** Bundled local fonts via `@fontsource-variable/*` (`oswald`, `cinzel`, `plus-jakarta-sans`, `jetbrains-mono`) so fonts are guaranteed loaded before `<canvas>` export
- **State:** `zustand` (client-only session state: step, layout, captured photos, frame, filter, stickers, stamp)
- **Capture & Rendering:** Native `navigator.mediaDevices.getUserMedia` + HTML5 `<canvas>` 2D API + Pointer Events sticker overlay
- **Tooling & Quality:** `oxlint`, `oxfmt` (with `sortTailwindcss`), `tailwind-lint`, `vitest`, `.vscode/settings.json` (`oxc.oxc-vscode`)
- **Hosting:** Vercel (static SPA over HTTPS — required for mobile camera access)

---

## 2. User Flow & Entry Modes

DOOMBOOTH uses a clean **2-step booth flow** with a short cinematic entry screen:

```text
[ Hero (/) ]  ──►  [ Step 1: Capture ]  ──►  [ Step 2: Studio & Export ]
                        │                              │
                        ├── Pick layout (4-Cut,        ├── Frames & Overlays
                        │   9:16, 4:5, 2×2)            ├── Color Filters
                        ├── Live Camera (countdown,    ├── SVG Stickers (drag/scale/rotate)
                        │   flash, mirror, retake)     ├── Custom Bottom Stamp
                        └── Upload Photos (1–4)        └── Save PNG / Web Share
```

### Entry Mode Toggle (`Direct to Booth` Fallback)

- **Default (`v1.0`):** Short Cinematic Hero with obsidian/emerald visual stage, sample 4-cut strip preview, and `Open Booth` / `Upload Photo` CTAs.
- **Documented Alternative (`Direct to Booth`):** The entry step is controlled by a single config flag (`DEFAULT_ENTRY_STEP: "hero" | "capture"` in `src/config/app.ts`) so switching `/` directly to Step 1 (`Capture`) requires a one-line change with zero architectural refactor.

---

## 3. Project Structure

```text
doombooth/
├── .vscode/
│   ├── extensions.json         # Recommended OXC & Tailwind CSS extensions
│   └── settings.json           # oxc.oxc-vscode formatter, Tailwind IntelliSense, non-relative imports
├── AGENTS.md                   # AI agent instructions & architectural guardrails
├── docs/
│   ├── brand.md
│   ├── design-system.md
│   ├── mvp.md
│   ├── roadmap.md
│   ├── references.md
│   ├── architecture.md
│   └── implementation-plan.md
├── public/
│   ├── favicon.svg
│   ├── icons/                  # Multi-size PNG & maskable PWA icons
│   └── images/                 # Hero backdrop, sample portrait, 16 frame backdrops, die-cut stickers
├── src/
│   ├── components/
│   │   ├── ui/                 # shadcn/ui primitives (Button, Card, Dialog, Tabs, ToggleGroup, Tooltip, etc.)
│   │   ├── landing/            # Theatrical Hero, interactive 2x2 showcase, comic Formats, draggable Stickers playground
│   │   ├── capture/            # CaptureView orchestrator, CameraStage, UploadDropzone, LayoutSelector, SlotStrip
│   │   ├── studio/             # StudioView, StickerOverlay, StudioToolDock + panels/, ExportPreviewDialog
│   │   └── layout/             # Docked-to-floating header, compact footer, PrivacyDialog, geometry-matched ViewFallback
│   ├── config/
│   │   └── app.ts              # App flags (DEFAULT_ENTRY_STEP), export filenames, limits
│   ├── hooks/
│   │   ├── use-camera.ts           # getUserMedia lifecycle, facingMode, mirror, frame snapshot
│   │   ├── use-capture-sequence.ts # Countdown timer, shutter flash, Manual/Auto slot sequencing
│   │   └── use-share.ts            # PNG download + mobile navigator.share fallback
│   ├── lib/
│   │   ├── utils.ts            # cn(), createUniqueId(), and reduced-motion-aware scroll helpers
│   │   ├── canvas-utils.ts     # Shared traceRoundedRect() and loadDecodedImage() Canvas 2D helpers
│   │   ├── image-upload.ts     # Client-side File -> CapturedPhoto decoder with Object URL cleanup
│   │   ├── layouts.ts          # Pixel geometry for 4-Cut, 9:16, 4:5, 2×2 (slot rects + safe zones)
│   │   ├── filters.ts          # CSS preview filter strings + Canvas 2D pixel/filter pipelines
│   │   ├── renderer.ts         # Deterministic high-res HTML5 <canvas> compositor (photos + frame + stickers + stamp)
│   │   └── svg-loader.ts       # Cached SVG string -> HTMLImageElement loader for crisp canvas drawing
│   ├── store/
│   │   └── booth-store.ts      # Zustand store for step, layout, slots, frame, filter, stickers, stamp
│   ├── themes/
│   │   ├── types.ts            # Reusable ThemePack, FrameDef, StickerDef, FilterDef interfaces
│   │   └── doomsday/           # Active Doomsday theme pack (frames, filters, custom SVG stickers)
│   │       ├── index.ts
│   │       ├── frames.ts
│   │       └── stickers.ts
│   ├── styles/
│   │   ├── tokens.css          # Obsidian/Emerald CSS tokens & @theme inline font/color mappings
│   │   ├── base.css            # Base layer defaults
│   │   ├── scrollbars.css      # Theme-aware subtle scrollbars
│   │   └── booth.css           # Stage glow & booth-specific utilities
│   ├── index.css               # Tailwind v4 + shadcn/tailwind.css + modular ./styles/* imports
│   ├── App.tsx
│   └── main.tsx
├── tests/                      # Vitest unit tests (layouts, renderer math, theme validation)
├── .oxfmtrc.json
├── .oxlintrc.json
├── components.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vercel.json
├── vite.config.ts
└── vitest.config.ts
```

---

## 4. Modular `ThemePack` Contract

All Doomsday branding and assets live inside `src/themes/doomsday/` behind a strict TypeScript interface so future seasonal/movie drops can be added without modifying the booth engine:

- `ThemePack`:
  - `id`, `name`, `tagline`, `watermark`
  - `frames: FrameDefinition[]` — supports each layout (`strip-4`, `story-9-16`, `poster-4-5`, `grid-2-2`) with canvas draw hooks (background fill, metallic borders, HUD ticks, title plates, safe-zone overlays)
  - `filters: FilterDefinition[]` — preview CSS filter + canvas render routine (including subtle grain / RGB split for _Incursion Glitch_)
  - `stickers: StickerDefinition[]` — categorized stickers (`masks`, `arcane`, `stamps`) supporting optional transparent die-cut WebP assets (`imageSrc`) with self-contained inline SVG fallback for crisp rendering in both DOM preview and high-res `<canvas>` export

---

## 5. Rendering & Sticker Coordinate Architecture

To guarantee that the **exported PNG matches the on-screen preview pixel-for-pixel**:

1. **Logical Canvas Space:** Every layout has a fixed target pixel size (`600×1800`, `1080×1920`, `1080×1350`, `1080×1080`).
2. **Normalized Sticker Coordinates:** Each placed sticker stores:
   - `x`, `y` in `[0, 1]` (center relative to canvas width/height)
   - `scale` (relative to canvas width)
   - `rotation` (degrees)
   - `flipX` (boolean)
3. **Interactive Overlay:** On Step 2 (Studio), the base composite (photos + filter + frame + stamp) renders in a scaled preview `<canvas>`, while stickers sit in an aligned Pointer Events overlay layer supporting smooth mouse & touch drag, corner resize/rotate handles, flip, and delete.
4. **Deterministic Export:** Clicking **Save Image** or **Share** runs `renderFinalCanvas()` at full native resolution (`document.fonts.ready` awaited first), draws each photo slot with `cover` crop math + active filter, draws the frame & stamp text, then rasterizes each SVG sticker at its exact normalized transform.

---

## 6. Quality & Script Standards (`package.json`)

Matching the `pahina` baseline:

- `dev` — `vite`
- `build` — `tsc -b && vite build`
- `preview` — `vite preview`
- `typecheck` — `tsc -b --noEmit`
- `lint` — `oxlint . --deny-warnings`
- `lint:fix` — `oxlint . --fix`
- `lint:tailwind` — `tailwind-lint --config src/index.css "src/**/*.{js,jsx,ts,tsx,css}"`
- `lint:tailwind:fix` — `tailwind-lint --config src/index.css --fix "src/**/*.{js,jsx,ts,tsx,css}"`
- `lint:all` — `npm run lint && npm run lint:tailwind`
- `format` — `oxfmt . --write`
- `format:check` — `oxfmt . --check`
- `test` — `vitest run`
