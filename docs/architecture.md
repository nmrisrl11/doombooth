# DOOMBOOTH — System Architecture

> Technical architecture, folder layout, `ThemePack` data contract, camera & canvas export pipeline, and developer tooling specification for **DOOMBOOTH**.

---

## 1. Tech Stack

- **Runtime & Build:** React 19, Vite 8, TypeScript 7, `npm`
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), shadcn/ui (`radix-nova` style, unified `radix-ui`), `lucide-react`, `tw-animate-css`
- **Typography:** Bundled local fonts via `@fontsource-variable/*` (`oswald`, `cinzel`, `plus-jakarta-sans`, `jetbrains-mono`) so fonts are guaranteed loaded before `<canvas>` export
- **State:** `zustand` (client-only session state: step, layout, captured photos, frame, filter, stickers, stamp)
- **Capture & Rendering:** Native `navigator.mediaDevices.getUserMedia` + HTML5 `<canvas>` 2D API + Pointer Events sticker overlay
- **Tooling & Quality:** `oxlint`, `oxfmt` (with `sortTailwindcss`), `tailwind-lint`, `vitest`, `lefthook` (`pre-commit` / `pre-push`), GitHub Actions CI/Deploy (`.github/workflows/ci.yml`), `.vscode/settings.json` (`oxc.oxc-vscode`)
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

- **Default (`v1.0`):** Short Cinematic Hero with obsidian/emerald visual stage, sample 2×2 preview, and `Open Booth` / `Upload Photo` CTAs.
- **Documented Alternative (`Direct to Booth`):** The entry step is controlled by a single config flag (`DEFAULT_ENTRY_STEP: "hero" | "capture"` in `src/config/app.ts`) so switching `/` directly to Step 1 (`Capture`) requires a one-line change with zero architectural refactor.

### Client-Side Routing & Decision Record (History API vs. React Router / `nuqs`)

DOOMBOOTH synchronizes Zustand's `step` with the browser History API using two lightweight modules (`src/lib/routing.ts` and `src/hooks/use-history-routing.ts`), backed by the SPA rewrite in `vercel.json`:

- **Route map:** `/` → `hero` (or `capture` when `DEFAULT_ENTRY_STEP === "capture"`), `/capture` → `capture`, `/studio` → `studio`, and any unknown pathname → `not-found` (preserving the unrecognized URL in the address bar).
- **Zero-flash initial hydration:** `createBoothStore()` resolves the initial step synchronously via `getInitialBoothStep()` so deep links like `/capture` render immediately without flashing Hero.
- **In-memory Studio guard:** Because photos stay strictly client-side in browser memory, direct visits/reloads to `/studio` or Forward navigation after clearing photos automatically fall back to `/capture` via `history.replaceState`.
- **Back/Forward & hash safety:** Programmatic step transitions call `history.pushState` and update `document.title`; `popstate` updates Zustand without pushing duplicate entries (preserving the Forward stack), while landing-page hashes (`/#formats`, `/#stickers`) remain intact on `/`.

#### Why Custom History API Instead of React Router or `nuqs`?

| Option                                                                   | Fit for DOOMBOOTH                                                                                                                                                                                                                                                                                                                          |
| :----------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Custom History API (`src/lib/routing.ts` + `use-history-routing.ts`)** | **Chosen for v1.0.** ~0.5 KB with zero dependencies, keeps Zustand (`step`) as the single source of truth across all views, guards `/studio` cleanly, and avoids router peer-dependency churn on React 19 / Vite 8 / TypeScript 7.                                                                                                         |
| **React Router (`react-router`)**                                        | **Deferred.** Adds ~15–25 KB gzipped and introduces a second navigation/state layer when v1.0 only has 3 flat views with no nested layouts, dynamic params, or data loaders. **Revisit trigger:** adopt React Router if Wave 2+ expands to 6+ routes or nested/dynamic paths (e.g., `/drops/:themeSlug`, `/changelog`, `/gallery/:id`).    |
| **`nuqs`**                                                               | **Complementary, not a replacement.** `nuqs` manages type-safe URL query-string state (`?layout=suit-4-5&filter=noir`), not pathname routing (`/capture`, `/studio`). **Revisit trigger:** use `URLSearchParams` for 1–2 optional deep-link presets, or adopt `nuqs` if the booth ever gains multi-parameter shareable filter/preset URLs. |

---

## 3. Project Structure

```text
doombooth/
├── .github/
│   └── workflows/
│       └── ci.yml              # Parallel lint, format, typecheck, test, build & gated Vercel deploy
├── .vscode/
│   ├── extensions.json         # Recommended OXC & Tailwind CSS extensions
│   └── settings.json           # oxc.oxc-vscode formatter, Tailwind IntelliSense, non-relative imports
├── AGENTS.md                   # AI agent instructions & architectural guardrails
├── docs/
│   ├── brand.md
│   ├── design-system.md
│   ├── handoff.md
│   ├── mvp.md
│   ├── roadmap.md
│   ├── references.md
│   ├── architecture.md
│   ├── implementation-plan.md
│   └── r2-storage.md           # Cloudflare R2 asset migration, CORS & caching guide
├── scripts/
│   ├── html-inject.ts          # Vite plugin injecting JSON-LD & startup splash controller into index.html
│   ├── install-git-hooks.mjs   # Safe Lefthook installer invoked by npm prepare
│   ├── offline-build.ts        # Vite plugin generating dist/sw.js + R2 preconnect hint
│   ├── offline-worker.js       # Service Worker (app shell precache + R2 CORS runtime cache)
│   ├── optimize-assets.py      # Pillow/NumPy WebP optimizer (alpha noise cleanup, method=6)
│   └── sync-r2.py              # boto3 parallel R2 sync, SHA-256 versioning & CDN verification
├── public/
│   ├── favicon.svg
│   ├── og-image.jpg            # Optimized 1200×630 OpenGraph / Twitter social share card
│   ├── icons/                  # Multi-size PNG & maskable PWA icons
│   └── images/                 # Hero backdrop, sample portrait, 16 frame backdrops, die-cut stickers, Suit Up standee
├── src/
│   ├── components/
│   │   ├── ui/                 # shadcn/ui primitives (Button, Card, Dialog, Tabs, ToggleGroup, Tooltip, etc.)
│   │   ├── landing/            # Theatrical Hero, interactive 2x2 showcase, comic Formats, draggable Stickers playground
│   │   ├── capture/            # CaptureView orchestrator, CameraStage, UploadDropzone, LayoutSelector, SlotStrip
│   │   ├── studio/             # StudioView, StickerOverlay, StudioToolDock + panels/, ExportPreviewDialog + ExportInspectorPanel
│   │   ├── states/             # Comic 404 (NotFoundView), EmptyState, ErrorState, AppErrorBoundary, state primitives
│   │   └── layout/             # Docked-to-floating header, compact footer, PrivacyDialog, geometry-matched ViewFallback
│   ├── config/
│   │   └── app.ts              # App flags (DEFAULT_ENTRY_STEP), export filenames, limits
│   ├── hooks/
│   │   ├── use-camera.ts           # getUserMedia lifecycle, facingMode, mirror, frame snapshot
│   │   ├── use-capture-sequence.ts # Countdown timer, shutter flash & Web Audio SFX, Manual/Auto sequencing
│   │   ├── use-face-drag.ts        # rAF-throttled Pointer Events face pan, pinch-zoom & twist-tilt for Suit Up mode
│   │   ├── use-history-routing.ts  # Two-way Zustand step <-> History API (/ /capture /studio) sync
│   │   ├── use-pan-inspect.ts      # Direct-DOM 1:1 drag-to-pan for 100% print preview inspection
│   │   └── use-share.ts            # PNG/GIF download + mobile navigator.share fallback
│   ├── lib/
│   │   ├── analytics.ts        # Privacy-safe aggregate PNG/GIF export tracking (@vercel/analytics + SDK-less PostHog HTTP capture)
│   │   ├── assets.ts           # R2 URL resolver (?v=<hash>) with local /images/* fallback
│   │   ├── asset-versions.ts   # Generated 8-char SHA-256 content hashes for R2 assets
│   │   ├── booth-audio.ts      # Synthesized Web Audio API countdown ticks & mechanical shutter SFX
│   │   ├── gif-exporter.ts     # Lazy gifenc 4:5 flipbook GIF / Boomerang encoder
│   │   ├── offline-app.ts      # Production Service Worker (/sw.js) registration
│   │   ├── utils.ts            # cn(), createUniqueId(), and reduced-motion-aware scroll helpers
│   │   ├── canvas-utils.ts     # Shared traceRoundedRect() and loadDecodedImage() Canvas 2D helpers
│   │   ├── image-upload.ts     # Client-side File -> CapturedPhoto decoder with Object URL cleanup
│   │   ├── layouts.ts          # Pixel geometry for 4-Cut, 9:16, 4:5, 2×2, Suit Up (slot rects + safe zones)
│   │   ├── filters.ts          # CSS preview filter strings + Canvas 2D pixel/filter pipelines
│   │   ├── renderer.ts         # Deterministic high-res HTML5 <canvas> compositor (photos + frame + stickers + stamp)
│   │   ├── routing.ts          # Pure pathname <-> BoothStep mapping, Studio guard, and document titles
│   │   ├── svg-loader.ts       # Cached SVG string -> HTMLImageElement loader for crisp canvas drawing
│   │   └── ticket-stamp.ts     # Perforated Cinema Ticket Stub SVG preview & Canvas 2D renderer
│   ├── seo/
│   │   └── structured-data.json # Schema.org WebSite & WebApplication JSON-LD graph
│   ├── startup/
│   │   └── splash-controller.js # Once-per-session camera-snap splash screen controller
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
├── lefthook.yml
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
