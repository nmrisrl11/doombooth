# DOOMBOOTH — References & Inspiration

> Product inspirations and open-source GitHub repositories referenced for camera capture, 4-cut strip composition, sticker manipulation, and client-side canvas export.

---

## 1. Product / UX Inspiration

### Stripori

- **URL:** https://stripori-photobooth.vercel.app
- **Source:** Closed-source
- **What we're referencing:**
  - Clean, approachable web photobooth flow focused on customizable photo strips, aesthetic frames, filters, and instant digital keepsake sharing.
  - Validates strong consumer demand for browser-based, mobile-friendly strip photobooths with zero app install required.
- **Scope note:** Stripori also includes remote virtual rooms for friends to capture together. DOOMBOOTH intentionally defers remote rooms past v1.0 to prioritize a fast, 100% client-side launch before the December 16–18 _Avengers: Doomsday_ opening weekend.

---

## 2. Open-Source GitHub References

| Repository                                                                                    | Stack                        | What to Reference                                                                                                                                                               |
| :-------------------------------------------------------------------------------------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **[`tedy69/photobooth`](https://github.com/tedy69/photobooth)**                               | React / Modern Web           | Best all-around reference: Korean 4-cut strips, classic strips, real-time camera capture, sticker/prop system, custom frames, filters, and PNG/JPEG/WebP + animated GIF export. |
| **[`LanishaThomas/photobooth-website`](https://github.com/LanishaThomas/photobooth-website)** | React, HTML5 Canvas          | Real-time camera preview, interactive drag-and-drop sticker customization, and client-side downloadable photo strips.                                                           |
| **[`AungMyoKyaw/photo-booth`](https://github.com/AungMyoKyaw/photo-booth)**                   | SvelteKit, HTML5 Canvas      | Clean math and layout reference for `4×1` vertical strips and `2×2` grids, multi-colored frames, high-res PNG canvas export, and mobile touch UX.                               |
| **[`Pawpawcodes/Retro-Photobooth`](https://github.com/Pawpawcodes/Retro-Photobooth)**         | React, Canvas, Web Audio API | Multi-shot countdown sequence, shutter flash timing, and synthesized Web Audio API shutter/countdown sound effects (useful for Wave 2).                                         |

---

## 3. Usage Guidelines

- Use these repositories strictly as **architectural and UX references** (e.g., how to handle camera aspect ratios, mirror flipping on export, touch-friendly sticker transforms, and crisp DPR canvas rendering).
- All DOOMBOOTH UI, code, frames, filters, and SVG sticker assets are authored fresh for this project.
