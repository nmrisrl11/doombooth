# DOOMBOOTH — Session Handoff

> Context snapshot for starting a fresh conversation cleanly at **Phase 1**.
>
> **Updated:** 2026-12-08  
> **Repository:** `https://github.com/nmrisrl11/doombooth` (`main`)  
> **Latest Pushed Commit:** `c0699f5` (`feat(brand): add A1-a logo, favicon suite, maskable icon, and webmanifest`)  
> **Target Release Window:** Wave 1 MVP live by **Dec 11, 2026** · Wave 2 polish by **Dec 14–15, 2026** (ahead of _Avengers: Doomsday_ opening Dec 16–18, 2026).

---

## 1. Completed & Verified (Phase 0 + Brand Assets)

Everything below is committed and pushed to `origin/main` with all checks passing (`npm run typecheck`, `npm run lint:all`, `npm run format:check`, `npm run test`, `npm run build`):

- **Documentation & Guardrails:**
  - `AGENTS.md` + `docs/` (`brand.md`, `design-system.md`, `architecture.md`, `mvp.md`, `implementation-plan.md`, `roadmap.md`, `references.md`).
- **Scaffold & Tooling (Latest Versions via `npm`):**
  - React 19 + Vite 8 + TypeScript 7 + Tailwind CSS v4 (`@tailwindcss/vite`) + shadcn/ui (`radix-nova`, unified `radix-ui`) + `lucide-react` + `zustand` + bundled `@fontsource-variable/*` (`syne`, `cinzel`, `plus-jakarta-sans`, `jetbrains-mono`).
  - OXC (`oxlint`, `oxfmt` with `sortTailwindcss`), `tailwind-lint`, `vitest`, `vercel.json`, and `.vscode/settings.json` (`oxc.oxc-vscode`).
- **Modular CSS (`src/styles/`):**
  - `src/index.css` imports `tailwindcss` (`source("./")`), `tw-animate-css`, `shadcn/tailwind.css`, and `./styles/{tokens,base,scrollbars,booth}.css`.
- **Installed Agent Skills (`.agents/skills/` + `skills-lock.json`):**
  - `emilkowalski/skills`: `emil-design-eng`, `mobile-native`, `gestures`, `animate`, `animation-performance`, `fix-layout-shift`
  - `shadcn-ui/ui`: `shadcn`
  - `anthropics/skills`: `frontend-design`
  - `vercel-labs/agent-skills`: `vercel-react-best-practices`, `web-design-guidelines`
  - `affaan-m/ECC`: `frontend-a11y`
  - `nmrisrl11/nmrisrl-skills`: `load-project-context`, `sync-and-push`
- **Finalized Brand Logo, Icons & Manifest (`A1-a` Tilted Emerald Clay Camera):**
  - `public/favicon.svg`, `public/favicon.ico` (`16/32/48`), `public/apple-touch-icon.png` (`180×180`), `public/icons/{favicon-16x16,favicon-32x32,icon-192,icon-512,icon-maskable-512}.png`, `public/site.webmanifest`, `docs/assets/brand/icon-maskable.svg`, and `src/components/brand/brand-logo.tsx`.

---

## 2. Locked-In Product & Architecture Decisions

1. **Flow:** 2-Step Booth (`Hero` → `Step 1: Capture / Upload` → `Step 2: Studio & Export`).
2. **Entry Screen:** Short Cinematic Hero by default; `DEFAULT_ENTRY_STEP` in `src/config/app.ts` allows switching `/` directly to `"capture"` (`Direct to Booth`) in one line.
3. **Art Direction:** Dark-first Obsidian (`#070A09`) + Gunmetal (`#111715`) + Latverian Emerald (`#16A34A` / `#22C55E`) + Forged Silver (`#CBD5E1`). All Wave 1 stickers and frames are **original crisp custom SVGs** (fan-made, no copyrighted studio marks).
4. **Engine & Export:** 100% client-side; custom `useCamera()` hook (`getUserMedia`); pure HTML5 `<canvas>` 2D renderer (`src/lib/renderer.ts`, never `html2canvas`); Pointer Events sticker overlay using normalized `0..1` coordinates; `ThemePack` separation (`src/themes/doomsday/`).
5. **Windows PowerShell Note:** Use `npm.cmd` (or `npx.cmd`) in Windows PowerShell because execution policy blocks `npm.ps1`.

---

## 3. Immediate Next Steps (Start Here in New Conversation)

Follow `docs/implementation-plan.md` starting at **Phase 1**:

1. **Phase 1 — Core Layout Engine, `ThemePack` Types & Zustand Store**
   - Create `src/themes/types.ts`
   - Create `src/lib/layouts.ts` (`strip-4` `600×1800`, `story-9-16` `1080×1920`, `poster-4-5` `1080×1350`, `grid-2-2` `1080×1080` + `cover` crop math)
   - Create `src/store/booth-store.ts` (Zustand store for step, layout, slots, frame, filter, stickers, stamp)
   - Add Vitest unit tests in `tests/layouts.test.ts`
2. **Phase 2 — Doomsday Theme Pack & Canvas 2D Renderer**
   - Implement 5 filters in `src/lib/filters.ts` (_Natural_, _Latverian Emerald_, _Brushed Chrome_, _Incursion Glitch_, _IMAX Noir_)
   - Implement 5 frames in `src/themes/doomsday/frames.ts` and 15+ custom SVG stickers in `src/themes/doomsday/stickers.ts`
   - Implement `src/lib/svg-loader.ts` and deterministic offscreen compositor `src/lib/renderer.ts`
3. **Phase 3 — Short Cinematic Hero & Step 1 (Capture / Upload)**
4. **Phase 4 — Step 2 (Studio, Pointer Events Stickers & PNG Export / Web Share)**

---

## 4. Suggested First Prompt for the New Conversation

> Read `AGENTS.md` and `docs/handoff.md`, then start building **Phase 1 & Phase 2** of DOOMBOOTH (layout geometry engine + Vitest tests, Zustand store, Doomsday `ThemePack` with 5 filters, 5 frames, 15+ custom SVG stickers, and the Canvas 2D renderer).
