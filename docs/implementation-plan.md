# DOOMBOOTH — Implementation Plan

> Phased build checklist for **Wave 1 (Launch MVP — target Dec 11)** and **Wave 2 (Pre-Showing Polish — target Dec 14–15)**.

---

## Phase 0 — Project Scaffold & Tooling Setup

- [x] Initialize `package.json` with latest React 19, Vite 8, TypeScript 7, Tailwind CSS v4, shadcn/ui (`radix-nova`), `lucide-react`, `zustand`, `@fontsource-variable/*`, `oxlint`, `oxfmt`, `tailwind-lint`, and `vitest`.
- [x] Configure `tsconfig*.json`, `vite.config.ts`, `vitest.config.ts`, `components.json`, `vercel.json`, `.gitignore`.
- [x] Configure `.oxlintrc.json`, `.oxfmtrc.json` (with `sortTailwindcss`), and `.vscode/settings.json` (`oxc.oxc-vscode`).
- [x] Set up modular `src/styles/` (`tokens.css`, `base.css`, `scrollbars.css`, `booth.css`) imported from `src/index.css` with Obsidian/Emerald design tokens and bundled fonts (`Oswald`, `Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`).
- [x] Add initial shadcn/ui `Button` primitive (additional primitives added as needed in Phases 3–4).
- [x] Verify clean baseline: `npm run typecheck`, `npm run lint:all`, `npm run format:check`, `npm run test`, `npm run build`.

---

## Phase 1 — Core Layout Engine, ThemePack & Zustand Store

- [x] Define `src/themes/types.ts` and `src/config/app.ts` (including `DEFAULT_ENTRY_STEP: "hero" | "capture"`).
- [x] Implement `src/lib/layouts.ts` with exact slot geometry and `cover` crop math for:
  - `strip-4` (`600×1800`)
  - `story-9-16` (`1080×1920`)
  - `poster-4-5` (`1080×1350`)
  - `grid-2-2` (`1080×1080`)
- [x] Implement `src/store/booth-store.ts` (step, layout, photo slots, frame, filter, stickers, stamp text, active sticker selection).
- [x] Write Vitest unit tests in `tests/layouts.test.ts` verifying slot bounds, aspect ratios, and crop math.

---

## Phase 2 — Doomsday Theme Pack (Frames, Filters & Custom SVGs)

- [x] Implement 10 canvas-compatible cinematic & comic filters in `src/lib/filters.ts` (_Natural_, _Latverian Emerald_, _Brushed Chrome_, _Incursion Glitch_, _IMAX Noir_, _Halftone Ink_, _Quantum Realm_, _Asgard Gold_, _Crimson Hex_, _Silver Age '64_).
- [x] Build 16 themed artwork frames in `src/themes/doomsday/frames.ts` (backed by optimized WebP artwork in `public/images/frames/` with adaptive footer legibility scrims: _IMAX Theatrical_, _Doom Sovereign_, _Latverian Citadel_, _Multiverse Incursion_, _Comic Splash #616_, _Avengers Gold_, _Vibranium Night_, _Sanctum Portal_, _Quantum Cosmos_, _Sentinel Ash_, _Fantastic Horizon_, _Optic Visor_, _Mjolnir Storm_, _Ten Rings Aura_, _Thunderbolts Noir_, _Star-Spangled Steel_).
- [x] Craft 46 crisp original stickers in `src/themes/doomsday/stickers.ts` with hybrid die-cut WebP (`public/images/stickers/`) + inline SVG fallback across 3 categories:
  - **Relics** (16 iconic hero/villain items: Star Shield, Storm Hammer, Arc Core, Monarch Mask, Cosmic Gauntlet, Time Amulet, Vibranium Claws, Web Emblem, Emerald Hood, Kinetic Ace, Ten Rings, Adamantium Claws, Twin Katanas, Stormbreaker, Fantastic 4, Psychic Helm)
  - **Arcane FX** (12 comic/cosmic energy effects: Sling Portal, Emerald Runes, Crimson Hex, Thunder Bolt, Kirby Krackle, Arcane Gaze, Optic Beam, Spider-Sense, Kinetic Burst, Bifrost Flare, Cosmic Flame, Incursion Rift)
  - **Stamps** (18 comic bursts, iconic quotes, SFX & hashtags: `DOOM!`, `ASSEMBLE!`, `SNAP!`, `KRAKOOM!`, `MEANWHILE...`, `ISSUE #616`, `VARIANT`, `ADMIT ONE`, `DOOMSDAY 2026`, `TO ME, MY X-MEN!`, `I CAN DO THIS ALL DAY`, `ON YOUR LEFT`, `FLAME ON!`, `WAKANDA FOREVER`, `SNIKT!`, `#DOOMSDAY`, `#TEAMDOOM`, `#EARTH616`)
- [x] Build `src/lib/svg-loader.ts` and `src/lib/renderer.ts` (deterministic offscreen canvas compositor).

---

## Phase 3 — Short Cinematic Hero & Step 1 (Capture / Upload)

- [x] Build the **Short Cinematic Hero** (`src/components/landing/`) with obsidian/emerald glow, interactive 2×2 showcase preview, and `Open Booth` / `Upload Photo` actions.
- [x] Build `src/hooks/use-camera.ts` (`getUserMedia`, front/rear camera toggle, mirror toggle, iOS Safari `playsInline`, graceful error states).
- [x] Build **Step 1: Capture** (`src/components/capture/`):
  - Layout selector (`4-Cut`, `9:16`, `4:5`, `2×2`)
  - Live viewfinder with corner HUD ticks, countdown timer (`Off`, `3s`, `5s`), shutter flash
  - Manual single-shot capture (default, auto-advancing to next empty slot) + Auto-sequence capture for multi-slot layouts + tap-to-retake / tap-to-replace any individual slot
  - Gallery upload support (1–4 images)
  - `Continue to Studio` CTA once required slots are filled

---

## Phase 4 — Step 2 (Studio, Interactive Stickers & Export)

- [x] Build **Step 2: Studio** (`src/components/studio/`):
  - Live scaled preview canvas + synchronized Pointer Events sticker overlay (drag, corner scale/rotate handle, flip, delete, layer bring-to-front)
  - Responsive equal-height darkroom tool dock (`ScrollArea`) for **Frames**, **Filters** (live photo contact sheet), **Stickers**, and **Stamp**, plus a pre-download **Final Print Preview** modal (`Fit` / `Inspect 100%`)
  - Custom bottom-plate stamp editor (`DEC 2026`, `EARTH-616`, or custom text)
- [x] Build `src/hooks/use-share.ts` for 1-tap high-res PNG download + native mobile Web Share API (`navigator.share`).
- [x] Add `public/favicon.svg`, `public/og-image.jpg`, `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest`, canonical + OpenGraph + JSON-LD structured data in `index.html`, privacy note, and fan-made disclaimer.

---

## Phase 5 — Verification & Wave 1 Deploy

- [x] Run full quality gate: `npm run typecheck`, `npm run lint:all`, `npm run format:check`, `npm run test`, `npm run build`.
- [x] Verify mobile & desktop responsive layout, WCAG/A11Y landmarks & lazy-image dimensions, camera/upload fallback, sticker gestures, and high-res PNG export clarity.
- [ ] Trigger manual production redeploy on Vercel (`doombooth.vercel.app`) and complete live mobile HTTPS hardware QA.

---

## Wave 2 — Pre-Showing Polish (Dec 12–15)

- [ ] Expand **Suit Up** standee roster from 2/5 (**Armored Emerald Cloak**, **Sovereign White Cloak**) to 5/5 in `src/themes/doomsday/suit.ts`:
  - [ ] **Sanctum Mystic Cloak** (`public/images/suits/sanctum-mystic-suit.webp`) — crimson-burgundy high-collared levitating cloak, dark navy-obsidian robes, weathered antique bronze chest amulet, candlelit sanctum backdrop.
  - [ ] **Vibranium Stealth Armor** (`public/images/suits/vibranium-stealth-suit.webp`) — matte-obsidian woven carbon-titanium armor, forged silver claw-collar accents, subtle violet kinetic seam glow, dark citadel backdrop.
  - [ ] **Multiverse Flight Suit** (`public/images/suits/multiverse-flight-suit.webp`) — textured deep-cobalt & matte-white ribbed tactical flight suit, brushed titanium collar hardware, cosmic observatory backdrop.
- [ ] Cinema Ticket Stamp overlay (`IMAX · DEC 16 · ROW / SEAT`).
- [ ] Animated 4-Cut GIF / Boomerang export (`gifenc`).
- [ ] Muteable Web Audio API countdown & shutter SFX.
- [ ] Second sticker & frame drop + PWA offline support.
