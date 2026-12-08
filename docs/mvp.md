# DOOMBOOTH — v1.0 MVP Specification

> Core user flow, booth features, sticker/overlay system, export pipeline, and acceptance criteria for **DOOMBOOTH v1.0** (targeted for the _Avengers: Doomsday_ December 2026 release window).

---

## 1. Core User Flow

1. **Land & Choose Mode:** User opens DOOMBOOTH and sees the live preview stage with immediate options to **Open Camera** or **Upload Photo** (no login, no onboarding wall).
2. **Pick Format:** Switch between **4-Cut Strip**, **Story / TikTok (`9:16`)**, or **Poster (`4:5`)**.
3. **Capture or Upload:**
   - **Camera mode:** Front/back camera toggle, mirror flip toggle, selectable countdown timer (`Off`, `3s`, `5s`), and auto-sequence capture for 4-Cut Strips (4 shots with countdown + visual flash).
   - **Upload mode:** Pick 1 photo (for single formats) or up to 4 photos (for 4-Cut Strip) from device gallery, with tap-to-replace per slot.
4. **Customize:**
   - **Frames / Overlays:** Apply themed frames (Obsidian Armor, Movie Poster, Incursion Fracture, Classic 4-Cut Strip).
   - **Filters:** One-tap cinematic color grades (Natural, Latverian Emerald, Brushed Chrome, Incursion Glitch, IMAX Noir).
   - **Stickers:** Tap to add original vector SVG stickers; drag, pinch/handle-resize, rotate, flip, and delete directly on the canvas.
   - **Optional Caption / Stamp:** Toggle date stamp (`DEC 2026`), timeline tag (`EARTH-616`), or short custom bottom-plate text.
5. **Export & Share:**
   - **Save Image:** Instant high-res PNG download (`doombooth-YYYYMMDD-HHmm.png`).
   - **Share:** Native Web Share API (`navigator.share` with image file) on supported mobile browsers for 1-tap posting to IG Stories, TikTok, or Messenger.

---

## 2. Starter Asset Packs (v1.0 — Original Inspired-By SVGs)

All visual assets are original vector artwork designed specifically for DOOMBOOTH (no copyrighted studio logos or movie stills):

### Frames & Overlays

- **Doomsday Poster (`9:16` & `4:5`):** Dramatic vignette, metallic border, `DEC 2026` billing block, emerald accent line.
- **Incursion HUD (`9:16` & `4:5`):** Tactical viewfinder ticks, `TIMELINE // EARTH-616`, `INCURSION DETECTED` badge.
- **Classic 4-Cut Obsidian Strip:** 4 stacked frames on obsidian or brushed-steel backing with `DOOMBOOTH • DEC 2026` footer.
- **Emerald Strip:** 4-cut strip with dark emerald matte backing and metallic silver dividers.

### Sticker Categories

- **Masks & Armor:** Stylized metal face mask, hooded cloak silhouette, glowing emerald eyes.
- **Arcane & Energy:** Runic magic circle, emerald lightning spark, fractured portal rift.
- **Hype Stamps:** `DOOM IS COMING`, `VARIANT DETECTED`, `OPENING WEEKEND`, `EARTH-616`, comic halftone bursts.

---

## 3. Modular Theme Architecture (Under the Hood)

Even though v1.0 ships with **100% Doomsday branding**, all theme assets and presets are driven by a typed `ThemePack` configuration:

- `id`, `name`, `palette`, `watermark`
- `frames[]`, `filters[]`, `stickers[]`, `stamps[]`

This guarantees the capture, canvas, sticker transform, and export engine can be reused for future movie/event drops without rewriting core logic.

---

## 4. Outside the v1.0 Scope

- No user accounts, cloud galleries, or server-side photo storage
- No AI image generation or server-side face-swapping (keeps it instant, free, and 100% client-side)
- No live WebAR 3D face-mesh tracking in v1.0 (stickers are placed/transformed manually on canvas; face-tracking is a post-MVP candidate)
- No video/MP4 recording in v1.0 (static high-res PNG export first)

---

## 5. v1.0 Acceptance Criteria

1. Works smoothly on both mobile browsers (iOS Safari, Android Chrome) and desktop browsers (Chrome, Edge, Firefox).
2. Camera capture works with front/rear switching, mirror toggle, and 3s/5s countdown; graceful fallback to Photo Upload if camera permission is denied or unavailable.
3. 4-Cut Strip auto-captures 4 photos sequentially and lets the user retake or replace any individual slot.
4. Stickers can be added, dragged, scaled, rotated, and removed with both touch gestures and mouse pointer controls.
5. Exported PNG matches the on-screen preview accurately at full target resolution (`1080×1920`, `1080×1350`, `600×1800`) with zero blurry text or broken fonts.
6. Mobile Web Share API works where supported, falling back cleanly to direct PNG download.
