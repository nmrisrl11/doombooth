# DOOMBOOTH — Design System & Canvas Specification

> Defines both the **Application UI** (dark tactical booth chrome) and the **Export Canvas** (high-resolution photobooth strips, poster frames, and social overlays).

---

## 1. Color Palette (Dark-First Tactical UI)

DOOMBOOTH is intentionally **dark-only** to preserve the obsidian armor aesthetic, maximize camera/photo contrast, and make emerald energy accents glow cleanly.

| Token                | Name              | Hex                         | Role                                                          |
| :------------------- | :---------------- | :-------------------------- | :------------------------------------------------------------ |
| `--background`       | Void Obsidian     | `#070A09`                   | App shell / main viewport canvas                              |
| `--surface`          | Gunmetal Slate    | `#111715`                   | Toolbars, sticker drawer, bottom sheets, cards                |
| `--surface-elevated` | Brushed Steel     | `#1B2421`                   | Active tabs, hover states, secondary buttons                  |
| `--foreground`       | Titanium White    | `#F8FAFC`                   | Primary headings, active labels                               |
| `--muted-foreground` | Ash Gray          | `#94A3B8`                   | Secondary labels, helper text, footer disclaimer              |
| `--border`           | Steel Hairline    | `rgba(255, 255, 255, 0.10)` | `1px` crisp structural borders & corner HUD ticks             |
| `--primary`          | Latverian Emerald | `#16A34A`                   | Primary CTAs (`Open Booth`, `Save Image`), active selections  |
| `--primary-hover`    | Emerald Pulse     | `#22C55E`                   | Hover/pressed primary action & shutter core                   |
| `--accent-glow`      | Arcane Jade       | `#4ADE80`                   | Subtle radial glow behind stage, rune highlights, active ring |
| `--accent-silver`    | Forged Silver     | `#CBD5E1`                   | Metallic icons, shutter ring, frame dividers                  |
| `--danger`           | Rift Crimson      | `#EF4444`                   | Recording dot, countdown alert, destructive confirm (`Clear`) |

---

## 2. Typography

Loaded cleanly (Google Fonts or `@fontsource/*` for zero canvas font-loading flicker during PNG export):

| Role                      | Font Family         | Weights      | Usage                                                                |
| :------------------------ | :------------------ | :----------- | :------------------------------------------------------------------- |
| **Display / Logo**        | `Oswald`            | `500`–`700`  | `DOOMBOOTH` wordmark, hero headline, bold poster frame headers       |
| **Regal / Frame Display** | `Cinzel`            | `600`, `700` | Optional chiseled serif inside "Doom / Latveria" movie poster frames |
| **UI Body / Controls**    | `Plus Jakarta Sans` | `400`–`600`  | Buttons, tabs, drawer labels, tooltips, mobile controls              |
| **HUD / Strip Metadata**  | `JetBrains Mono`    | `400`, `500` | Film-strip codes (`FRAME 01/04`), `EARTH-616`, `DEC 2026` timestamps |

---

## 3. Export Canvas Presets

All exports render at high resolution on an offscreen HTML5 `<canvas>` (device-independent, crisp on Retina & social compression):

| Preset                | Aspect Ratio | Export Resolution | Primary Use Case                                   |
| :-------------------- | :----------- | :---------------- | :------------------------------------------------- |
| **Story / TikTok**    | `9:16`       | `1080 × 1920 px`  | IG Stories, TikTok, Reels, Facebook Stories        |
| **IG Poster Feed**    | `4:5`        | `1080 × 1350 px`  | Instagram feed, movie-poster style single shot     |
| **Square Card**       | `1:1`        | `1080 × 1080 px`  | Profile picture, X/Threads, quick share            |
| **4-Cut Booth Strip** | `~1:3`       | `600 × 1800 px`   | Classic vertical 4-photo strip with branded footer |

### Canvas Safe Zones

- **Story / TikTok (`9:16`):** Keep top `14%` and bottom `20%` clear of critical user-face framing so platform UI (username, caption, buttons) doesn't cover stickers or titles.
- **4-Cut Strip:** Equal `4:3` or `1:1` photo slots with consistent metallic padding and a dedicated bottom footer plate (`DOOMBOOTH • DEC 2026 • EARTH-616`).

---

## 4. Visual Motifs & Filter Direction

### UI Motifs

- **Stage Glow:** Soft emerald radial gradient (`rgba(34, 197, 94, 0.14)`) behind active showcase stages.
- **Tactile Shutter:** Outer Forged Silver ring (`3px`) + inner Latverian Emerald core with clean press feedback.
- **Dot-Matrix & Halftone Surfaces:** Subtle radial dot-matrix texture inside sticker cards, upload dropzone, and interactive playgrounds.

### Built-In Color Filters (Canvas-Rendered)

1. **Natural** — Clean, unmodified capture.
2. **Latverian Emerald** — Deep shadows, lifted metallic highlights, signature green grade.
3. **Brushed Chrome** — High-contrast monochrome with subtle cool steel/emerald split-tone.
4. **Incursion Glitch** — Subtle RGB chromatic aberration + scanline/grain texture.
5. **IMAX Noir** — Punchy cinematic contrast, warm-dark shadows, subtle vignette.
6. **Halftone Ink** — Crisp comic-book contrast with Ben-Day halftone texture.
7. **Quantum Realm** — Luminous cyan/magenta cosmic tint and elevated highlights.
8. **Asgard Gold** — Warm burnished-gold theatrical grade.
9. **Crimson Hex** — Deep scarlet-violet chaos-magic color shift.
10. **Silver Age '64** — Vintage printed comic-paper warmth and subtle grain.

---

## 5. Responsive Layout & Motion Principles

- **Mobile-First Booth (`< 1024px`):**
  - Full-height viewport (`100dvh`) with minimal top bar (`DOOMBOOTH` logo + format switcher + Export).
  - Center-stage live camera / editable canvas.
  - Bottom dock with segmented tabs: **Capture**, **Frames**, **Filters**, **Stickers**, **Text/Stamps**.
- **Desktop Studio (`>= 1024px`):**
  - Centered live canvas stage (`~60%`) with side inspector drawer (`~40%`, max `420px`) for Frames, Filters, and Stickers.
- **Motion:** Fast, purposeful transitions (`150–220ms` ease-out). Shutter flash uses a brief crisp white/emerald pulse (`180ms`). Avoid heavy continuous animations that drain mobile battery while the camera is active.
