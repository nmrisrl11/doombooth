# DOOMBOOTH — Post-MVP Roadmap

> Planned enhancements after the v1.0 opening-weekend launch.

---

## Shipped for the Dec 14 Public Launch

- Cinema Ticket Stub with editable format, date, row, seat, and screen.
- Muteable Web Audio countdown and shutter sounds.
- PWA installation and offline caching.
- Animated GIF export with Loop and Boomerang modes for multi-photo layouts.

## Phase 1 — Opening Weekend Polish (Dec 2026)

- Additional community-requested sticker packs, including extra comic callouts.
- Optional offline export-analytics retry queue (buffer failed `booth_export` payloads with ISO timestamps in `localStorage` and flush to `/ph/capture` on `online` / next app open; currently offline exports succeed locally while analytics fail silently by design).

## Phase 2 — Motion & Reels Export

- Short `9:16` animated glitch/portal intro video export (WebCodecs / MediaRecorder) ready for TikTok & Reels.
- Optional client-side face-landmark auto-placement for masks and glowing eyes (MediaPipe Face Landmarker).

## Phase 3 — Multi-Theme Drop Engine (2027+)

- Leverage the modular `ThemePack` architecture to launch new seasonal or movie drops (New Year, Valentine's, future blockbuster releases, concerts, or an umbrella multi-theme photobooth hub).
- Shareable custom theme/frame links.
