import { resolveAssetUrl } from "@/lib/assets";
import type { StickerDefinition } from "@/themes/types";

/**
 * 54 original, fan-made stickers across 3 categories:
 * - `masks` (UI label: Relics) — 19 iconic hero/villain signature items & wearable props
 * - `arcane` (UI label: Arcane FX) — 12 comic & cosmic energy effects
 * - `stamps` (UI label: Stamps) — 23 theatrical badges, comic callouts & hashtags
 */
export const DOOMSDAY_STICKERS: readonly StickerDefinition[] = [
	/* ======================================================================== */
	/* RELICS (19)                                                              */
	/* ======================================================================== */
	{
		id: "doomsday-emblem",
		name: "Doomsday Emblem",
		category: "masks",
		aspectRatio: 1,
		defaultScale: 0.28,
		imageSrc: resolveAssetUrl("/images/stickers/doomsday-emblem.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="52" fill="#0b100e" stroke="#cbd5e1" stroke-width="6"/>
  <circle cx="60" cy="60" r="44" fill="none" stroke="#22c55e" stroke-width="2.5"/>
  <path d="M60 18L88 94H74L67 74H53L46 94H32L60 18ZM57 62H63L60 46Z" fill="#cbd5e1" stroke="#070a09" stroke-width="2"/>
</svg>`,
	},
	{
		id: "tactical-visor",
		name: "Tactical Visor",
		category: "masks",
		aspectRatio: 3.88,
		defaultScale: 0.42,
		imageSrc: resolveAssetUrl("/images/stickers/tactical-visor.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 62">
  <path d="M8 14L46 8H106L120 20L134 8H194L232 14L224 44L192 54H138L120 34L102 54H48L16 44Z" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/>
  <path d="M22 18H104L96 46H46L26 38Z" fill="#16a34a"/>
  <path d="M136 18H218L214 38L194 46H144Z" fill="#16a34a"/>
</svg>`,
	},
	{
		id: "cinema-3d-glasses",
		name: "3D Cinema Glasses",
		category: "masks",
		aspectRatio: 3.03,
		defaultScale: 0.42,
		imageSrc: resolveAssetUrl("/images/stickers/cinema-3d-glasses.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 212 70">
  <rect x="10" y="12" width="84" height="46" rx="12" fill="#cbd5e1" fill-opacity="0.35" stroke="#0b100e" stroke-width="8"/>
  <rect x="118" y="12" width="84" height="46" rx="12" fill="#cbd5e1" fill-opacity="0.35" stroke="#0b100e" stroke-width="8"/>
  <path d="M94 26H118" stroke="#22c55e" stroke-width="5" stroke-linecap="round"/>
</svg>`,
	},
	{
		id: "star-shield",
		name: "Star Shield",
		category: "masks",
		aspectRatio: 1,
		defaultScale: 0.25,
		imageSrc: resolveAssetUrl("/images/stickers/star-shield.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="sh-red" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#ef4444"/>
      <stop offset="65%" stop-color="#b91c1c"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </radialGradient>
    <linearGradient id="sh-sil" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="50%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <radialGradient id="sh-blu" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="54" fill="url(#sh-red)" stroke="#450a0a" stroke-width="2.5"/>
  <circle cx="60" cy="60" r="42" fill="url(#sh-sil)"/>
  <circle cx="60" cy="60" r="31" fill="url(#sh-red)"/>
  <circle cx="60" cy="60" r="20" fill="url(#sh-blu)"/>
  <polygon points="60,42 64.6,54.2 77.6,54.8 67.4,62.8 70.9,75.4 60,68.1 49.1,75.4 52.6,62.8 42.4,54.8 55.4,54.2" fill="url(#sh-sil)"/>
  <path d="M22 44A44 44 0 0 1 76 19" fill="none" stroke="#fff" stroke-opacity="0.32" stroke-width="4" stroke-linecap="round"/>
</svg>`,
	},
	{
		id: "storm-hammer",
		name: "Storm Hammer",
		category: "masks",
		aspectRatio: 0.62,
		defaultScale: 0.22,
		imageSrc: resolveAssetUrl("/images/stickers/storm-hammer.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 102 120">
  <defs>
    <linearGradient id="hm-metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="45%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <linearGradient id="hm-grip" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="50%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
  </defs>
  <rect x="44" y="54" width="14" height="52" rx="3" fill="url(#hm-grip)" stroke="#291408" stroke-width="2"/>
  <path d="M44 64h14M44 74h14M44 84h14M44 94h14" stroke="#f59e0b" stroke-opacity="0.45" stroke-width="1.5"/>
  <rect x="41" y="102" width="20" height="8" rx="3" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>
  <path d="M16 14h70l8 8v28l-8 8H16l-8-8V22z" fill="url(#hm-metal)" stroke="#0f172a" stroke-width="2.5"/>
  <path d="M18 18h66l5 5v24l-5 5H18l-5-5V23z" fill="none" stroke="#e2e8f0" stroke-opacity="0.4" stroke-width="1.5"/>
  <path d="M24 35h54" stroke="#38bdf8" stroke-opacity="0.65" stroke-width="2" stroke-dasharray="6 4"/>
  <circle cx="51" cy="35" r="5" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
</svg>`,
	},
	{
		id: "arc-core",
		name: "Arc Core",
		category: "masks",
		aspectRatio: 1,
		defaultScale: 0.22,
		imageSrc: resolveAssetUrl("/images/stickers/arc-core.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="ac-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="38%" stop-color="#67e8f9"/>
      <stop offset="72%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#082f49" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="52" fill="#0f172a" stroke="#94a3b8" stroke-width="4"/>
  <circle cx="60" cy="60" r="44" fill="none" stroke="#38bdf8" stroke-width="7" stroke-dasharray="14 6"/>
  <circle cx="60" cy="60" r="34" fill="url(#ac-glow)"/>
  <polygon points="60,34 84,74 36,74" fill="#e0f2fe" fill-opacity="0.88" stroke="#0369a1" stroke-width="2.5"/>
  <circle cx="60" cy="60" r="10" fill="#ffffff"/>
</svg>`,
	},
	{
		id: "monarch-mask",
		name: "Monarch Mask",
		category: "masks",
		aspectRatio: 0.75,
		defaultScale: 0.25,
		imageSrc: resolveAssetUrl("/images/stickers/monarch-mask.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120">
  <defs>
    <linearGradient id="mm-steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="48%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
    <linearGradient id="mm-eye" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="50%" stop-color="#bbf7d0"/>
      <stop offset="100%" stop-color="#22c55e"/>
    </linearGradient>
  </defs>
  <path d="M50 6L84 20l6 44-16 38-24 12-24-12-16-38 6-44z" fill="url(#mm-steel)" stroke="#0f172a" stroke-width="3"/>
  <path d="M50 8v104" stroke="#1e293b" stroke-opacity="0.45" stroke-width="2"/>
  <path d="M22 44l22 6-4 9-18-5zM78 44l-22 6 4 9 18-5z" fill="#070a09"/>
  <path d="M25 46l16 4-2 5-14-4zM75 46l-16 4 2 5 14-4z" fill="url(#mm-eye)"/>
  <rect x="33" y="76" width="34" height="17" rx="3" fill="#0f172a"/>
  <path d="M40 76v17M47 76v17M53 76v17M60 76v17" stroke="#94a3b8" stroke-width="2"/>
  <circle cx="24" cy="28" r="2.2" fill="#0f172a"/><circle cx="76" cy="28" r="2.2" fill="#0f172a"/>
  <circle cx="20" cy="64" r="2.2" fill="#0f172a"/><circle cx="80" cy="64" r="2.2" fill="#0f172a"/>
</svg>`,
	},
	{
		id: "cosmic-gauntlet",
		name: "Cosmic Gauntlet",
		category: "masks",
		aspectRatio: 0.52,
		defaultScale: 0.22,
		imageSrc: resolveAssetUrl("/images/stickers/cosmic-gauntlet.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 94 120">
  <defs>
    <linearGradient id="cg-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
  </defs>
  <path d="M26 24c0-6 8-6 8 0v18h4V18c0-6 8-6 8 0v22h4V16c0-6 8-6 8 0v24h4V22c0-6 8-6 8 0v38l-6 20 4 28H24l4-28-10-16V44c0-5 8-5 8 0v8z" fill="url(#cg-gold)" stroke="#451a03" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="30" cy="52" r="4.2" fill="#a855f7" stroke="#fef08a" stroke-width="1.2"/>
  <circle cx="42" cy="50" r="4.2" fill="#3b82f6" stroke="#fef08a" stroke-width="1.2"/>
  <circle cx="54" cy="50" r="4.2" fill="#ef4444" stroke="#fef08a" stroke-width="1.2"/>
  <circle cx="66" cy="52" r="4.2" fill="#f97316" stroke="#fef08a" stroke-width="1.2"/>
  <circle cx="48" cy="68" r="6" fill="#facc15" stroke="#fff" stroke-width="1.5"/>
  <circle cx="22" cy="64" r="3.8" fill="#22c55e" stroke="#fef08a" stroke-width="1.2"/>
</svg>`,
	},
	{
		id: "time-amulet",
		name: "Time Amulet",
		category: "masks",
		aspectRatio: 1.27,
		defaultScale: 0.26,
		imageSrc: resolveAssetUrl("/images/stickers/time-amulet.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 138 120">
  <defs>
    <linearGradient id="ta-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <radialGradient id="ta-gem" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#dcfce7"/>
      <stop offset="45%" stop-color="#22c55e"/>
      <stop offset="100%" stop-color="#14532d"/>
    </radialGradient>
  </defs>
  <ellipse cx="69" cy="60" rx="58" ry="44" fill="url(#ta-gold)" stroke="#451a03" stroke-width="3"/>
  <path d="M22 60Q69 16 116 60Q69 104 22 60Z" fill="#071910" stroke="#fde047" stroke-width="2.5"/>
  <circle cx="69" cy="60" r="24" fill="url(#ta-gem)" stroke="#86efac" stroke-width="2"/>
  <polygon points="69,41 80,60 69,79 58,60" fill="#bbf7d0" fill-opacity="0.7"/>
  <circle cx="69" cy="60" r="6" fill="#ffffff"/>
</svg>`,
	},
	{
		id: "vibranium-claws",
		name: "Vibranium Claws",
		category: "masks",
		aspectRatio: 0.91,
		defaultScale: 0.27,
		imageSrc: resolveAssetUrl("/images/stickers/vibranium-claws.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 120">
  <defs>
    <linearGradient id="vc-slash" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="55%" stop-color="#c084fc"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
  </defs>
  <path d="M18 18C42 36 74 66 102 104C82 78 54 52 26 30Z" fill="url(#vc-slash)" stroke="#0f172a" stroke-width="2"/>
  <path d="M40 12C64 32 94 64 118 98C98 72 72 46 48 24Z" fill="url(#vc-slash)" stroke="#0f172a" stroke-width="2"/>
  <path d="M12 40C36 58 64 82 86 112C68 90 42 68 18 50Z" fill="url(#vc-slash)" stroke="#0f172a" stroke-width="2"/>
</svg>`,
	},
	{
		id: "web-emblem",
		name: "Web Emblem",
		category: "masks",
		aspectRatio: 0.72,
		defaultScale: 0.23,
		imageSrc: resolveAssetUrl("/images/stickers/web-emblem.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 102 120">
  <defs>
    <radialGradient id="we-red" cx="40%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </radialGradient>
  </defs>
  <path d="M51 8C78 8 92 30 90 62C88 88 70 112 51 112C32 112 14 88 12 62C10 30 24 8 51 8Z" fill="url(#we-red)" stroke="#0f172a" stroke-width="3"/>
  <path d="M51 8v104M12 62h78M22 24l58 72M80 24L22 96" stroke="#0f172a" stroke-opacity="0.45" stroke-width="1.5"/>
  <path d="M18 46Q34 38 45 58Q32 72 18 60Z" fill="#ffffff" stroke="#0f172a" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M84 46Q68 38 57 58Q70 72 84 60Z" fill="#ffffff" stroke="#0f172a" stroke-width="4.5" stroke-linejoin="round"/>
</svg>`,
	},
	{
		id: "emerald-hood",
		name: "Emerald Hood",
		category: "masks",
		aspectRatio: 0.9,
		defaultScale: 0.34,
		imageSrc: resolveAssetUrl("/images/stickers/emerald-hood.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 126 120">
  <defs>
    <linearGradient id="eh-cloth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="52%" stop-color="#14532d"/>
      <stop offset="100%" stop-color="#052e16"/>
    </linearGradient>
  </defs>
  <path d="M63 8C30 8 12 40 10 92l22 18 12-18C42 64 48 34 63 34s21 30 19 58l12 18 22-18C114 40 96 8 63 8Z" fill="url(#eh-cloth)" stroke="#052e16" stroke-width="3"/>
  <circle cx="34" cy="96" r="7" fill="#facc15" stroke="#78350f" stroke-width="2"/>
  <circle cx="92" cy="96" r="7" fill="#facc15" stroke="#78350f" stroke-width="2"/>
  <path d="M41 96h44" stroke="#fde047" stroke-width="2.5" stroke-dasharray="5 3"/>
</svg>`,
	},
	{
		id: "kinetic-ace",
		name: "Kinetic Ace",
		category: "masks",
		aspectRatio: 0.82,
		defaultScale: 0.23,
		imageSrc: resolveAssetUrl("/images/stickers/kinetic-ace.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 94 120">
  <defs>
    <radialGradient id="ka-aura" cx="50%" cy="50%" r="54%">
      <stop offset="0%" stop-color="#f0abfc" stop-opacity="0.95"/>
      <stop offset="58%" stop-color="#d946ef" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#701a75" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ka-card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fdf4ff"/>
      <stop offset="65%" stop-color="#f5d0fe"/>
      <stop offset="100%" stop-color="#e879f9"/>
    </linearGradient>
  </defs>
  <ellipse cx="47" cy="60" rx="45" ry="56" fill="url(#ka-aura)"/>
  <g transform="rotate(-7 47 60)">
    <rect x="17" y="13" width="60" height="94" rx="7" fill="url(#ka-card)" stroke="#a21caf" stroke-width="3"/>
    <text x="24" y="30" fill="#86198f" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="14">A</text>
    <text x="70" y="99" text-anchor="end" fill="#86198f" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="14">A</text>
    <path d="M47 36c-9 12-17 18-17 26a10 10 0 0 0 14 9l-4 12h14l-4-12a10 10 0 0 0 14-9c0-8-8-14-17-26Z" fill="#701a75" stroke="#fdf4ff" stroke-width="1.5"/>
  </g>
</svg>`,
	},
	{
		id: "ten-rings-relic",
		name: "Ten Rings",
		category: "masks",
		aspectRatio: 1.06,
		defaultScale: 0.27,
		imageSrc: resolveAssetUrl("/images/stickers/ten-rings-relic.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 120">
  <defs>
    <linearGradient id="tr-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    <linearGradient id="tr-azure" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e0f2fe"/>
      <stop offset="50%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0369a1"/>
    </linearGradient>
  </defs>
  <ellipse cx="48" cy="54" rx="30" ry="22" fill="none" stroke="url(#tr-azure)" stroke-width="8" transform="rotate(-18 48 54)"/>
  <ellipse cx="82" cy="66" rx="30" ry="22" fill="none" stroke="url(#tr-gold)" stroke-width="8" transform="rotate(16 82 66)"/>
  <ellipse cx="66" cy="40" rx="22" ry="15" fill="none" stroke="url(#tr-gold)" stroke-width="6.5" transform="rotate(6 66 40)"/>
  <ellipse cx="66" cy="82" rx="22" ry="15" fill="none" stroke="url(#tr-azure)" stroke-width="6.5" transform="rotate(-8 66 82)"/>
  <circle cx="34" cy="36" r="3" fill="#fef08a"/>
  <circle cx="98" cy="84" r="3" fill="#7dd3fc"/>
</svg>`,
	},
	{
		id: "adamantium-claws",
		name: "Adamantium Claws",
		category: "masks",
		aspectRatio: 0.99,
		defaultScale: 0.28,
		imageSrc: resolveAssetUrl("/images/stickers/adamantium-claws.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 138 120">
  <defs>
    <linearGradient id="ad-blade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="#cbd5e1"/>
      <stop offset="75%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <path d="M16 98C36 62 72 30 124 12C86 40 56 72 32 106Z" fill="url(#ad-blade)" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M36 106C58 72 90 42 130 28C96 54 68 82 50 112Z" fill="url(#ad-blade)" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M8 82C26 48 58 22 102 8C68 32 42 60 22 90Z" fill="url(#ad-blade)" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M24 94C44 64 74 36 112 18" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="1.6"/>
</svg>`,
	},
	{
		id: "twin-katanas",
		name: "Twin Katanas",
		category: "masks",
		aspectRatio: 1,
		defaultScale: 0.28,
		imageSrc: resolveAssetUrl("/images/stickers/twin-katanas.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="tk-steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="55%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
  </defs>
  <g transform="rotate(-42 60 60)">
    <polygon points="56,6 64,14 63,82 57,82" fill="url(#tk-steel)" stroke="#0f172a" stroke-width="2"/>
    <rect x="49" y="80" width="22" height="6" rx="2" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="55" y="86" width="10" height="26" rx="2" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
    <path d="M55 92l10 5M55 99l10 5M55 106l10 4" stroke="#0f172a" stroke-width="1.6"/>
  </g>
  <g transform="rotate(42 60 60)">
    <polygon points="56,6 64,14 63,82 57,82" fill="url(#tk-steel)" stroke="#0f172a" stroke-width="2"/>
    <rect x="49" y="80" width="22" height="6" rx="2" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="55" y="86" width="10" height="26" rx="2" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
    <path d="M55 92l10 5M55 99l10 5M55 106l10 4" stroke="#0f172a" stroke-width="1.6"/>
  </g>
</svg>`,
	},
	{
		id: "stormbreaker-axe",
		name: "Stormbreaker",
		category: "masks",
		aspectRatio: 0.57,
		defaultScale: 0.22,
		imageSrc: resolveAssetUrl("/images/stickers/stormbreaker-axe.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 120">
  <defs>
    <linearGradient id="sb-uru" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="50%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <linearGradient id="sb-haft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="50%" stop-color="#a16207"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
  </defs>
  <path d="M50 18c6 26 2 60 8 94h-12c-4-34-2-68-6-94Z" fill="url(#sb-haft)" stroke="#291408" stroke-width="2"/>
  <path d="M46 24h20l26-14c6 18 6 38-2 54L64 52H46Z" fill="url(#sb-uru)" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M44 26H20l-6 12 6 12h24Z" fill="url(#sb-uru)" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M68 20l14-6M74 36l14 2" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
</svg>`,
	},
	{
		id: "fantastic-four-badge",
		name: "Fantastic 4",
		category: "masks",
		aspectRatio: 1,
		defaultScale: 0.23,
		imageSrc: resolveAssetUrl("/images/stickers/fantastic-four-badge.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="ff-blue" cx="35%" cy="30%" r="72%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="55%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0c4a6e"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="54" fill="#f8fafc" stroke="#0c4a6e" stroke-width="4"/>
  <circle cx="60" cy="60" r="44" fill="url(#ff-blue)" stroke="#e0f2fe" stroke-width="3"/>
  <path d="M66 28L34 68h28v22h14V68h10V56H76V28H66Zm-2 28H48l16-20v20Z" fill="#ffffff" stroke="#0c4a6e" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`,
	},
	{
		id: "psychic-helm",
		name: "Psychic Helm",
		category: "masks",
		aspectRatio: 0.79,
		defaultScale: 0.27,
		imageSrc: resolveAssetUrl("/images/stickers/psychic-helm.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 120">
  <defs>
    <linearGradient id="ph-red" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ef4444"/>
      <stop offset="55%" stop-color="#991b1b"/>
      <stop offset="100%" stop-color="#450a0a"/>
    </linearGradient>
    <linearGradient id="ph-purp" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c084fc"/>
      <stop offset="100%" stop-color="#581c87"/>
    </linearGradient>
  </defs>
  <path d="M54 8C24 8 10 32 10 66l12 44 16-6V62c0-10 8-16 16-16s16 6 16 16v42l16 6 12-44C98 32 84 8 54 8Z" fill="url(#ph-red)" stroke="#2e0606" stroke-width="3" stroke-linejoin="round"/>
  <path d="M54 8v38M22 44c10-6 22-8 32-8s22 2 32 8" fill="none" stroke="url(#ph-purp)" stroke-width="6" stroke-linecap="round"/>
  <path d="M22 72l16 4M86 72l-16 4" stroke="url(#ph-purp)" stroke-width="5" stroke-linecap="round"/>
</svg>`,
	},

	/* ======================================================================== */
	/* ARCANE FX (12)                                                           */
	/* ======================================================================== */
	{
		id: "sling-portal",
		name: "Sling Portal",
		category: "arcane",
		aspectRatio: 1.01,
		defaultScale: 0.34,
		imageSrc: resolveAssetUrl("/images/stickers/sling-portal.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="sp-ring" cx="50%" cy="50%" r="50%">
      <stop offset="68%" stop-color="#f97316" stop-opacity="0"/>
      <stop offset="84%" stop-color="#fbbf24"/>
      <stop offset="94%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#7c2d12" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="54" fill="url(#sp-ring)"/>
  <circle cx="60" cy="60" r="42" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="10 5 4 6"/>
  <path d="M98 30l12-8M104 54l12-2M96 86l12 8M24 90l-12 8M16 62l-12 2M26 30l-12-8" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,
	},
	{
		id: "emerald-runes",
		name: "Emerald Runes",
		category: "arcane",
		aspectRatio: 1,
		defaultScale: 0.32,
		imageSrc: resolveAssetUrl("/images/stickers/emerald-runes.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="50" fill="none" stroke="#4ade80" stroke-width="2.5"/>
  <circle cx="60" cy="60" r="40" fill="none" stroke="#22c55e" stroke-width="1.5" stroke-dasharray="6 4"/>
  <polygon points="60,12 102,84 18,84" fill="none" stroke="#86efac" stroke-width="2"/>
  <polygon points="60,108 18,36 102,36" fill="none" stroke="#22c55e" stroke-width="2"/>
  <circle cx="60" cy="60" r="14" fill="#16a34a" fill-opacity="0.3" stroke="#bbf7d0" stroke-width="2"/>
</svg>`,
	},
	{
		id: "crimson-hex",
		name: "Crimson Hex",
		category: "arcane",
		aspectRatio: 1.11,
		defaultScale: 0.28,
		imageSrc: resolveAssetUrl("/images/stickers/crimson-hex.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="ch-orb" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fecaca"/>
      <stop offset="40%" stop-color="#ef4444"/>
      <stop offset="78%" stop-color="#991b1b" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#450a0a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="48" fill="url(#ch-orb)"/>
  <polygon points="60,16 98,38 98,82 60,104 22,82 22,38" fill="none" stroke="#fca5a5" stroke-width="2.5"/>
  <circle cx="60" cy="60" r="16" fill="#ffffff" fill-opacity="0.85"/>
</svg>`,
	},
	{
		id: "thunder-bolt",
		name: "Thunder Bolt",
		category: "arcane",
		aspectRatio: 0.92,
		defaultScale: 0.25,
		imageSrc: resolveAssetUrl("/images/stickers/thunder-bolt.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 86 120">
  <defs>
    <linearGradient id="tb-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="50%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>
  <polygon points="52,6 14,62 42,62 30,114 74,52 46,52" fill="url(#tb-grad)" stroke="#082f49" stroke-width="3" stroke-linejoin="round"/>
</svg>`,
	},
	{
		id: "kirby-krackle",
		name: "Kirby Krackle",
		category: "arcane",
		aspectRatio: 0.97,
		defaultScale: 0.3,
		imageSrc: resolveAssetUrl("/images/stickers/kirby-krackle.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 120">
  <circle cx="66" cy="60" r="32" fill="#22c55e" fill-opacity="0.35"/>
  <circle cx="66" cy="60" r="18" fill="#090b0a" stroke="#4ade80" stroke-width="3"/>
  <circle cx="34" cy="38" r="10" fill="#090b0a" stroke="#4ade80" stroke-width="2.5"/>
  <circle cx="98" cy="34" r="8" fill="#090b0a" stroke="#4ade80" stroke-width="2"/>
  <circle cx="104" cy="78" r="11" fill="#090b0a" stroke="#4ade80" stroke-width="2.5"/>
  <circle cx="30" cy="84" r="7" fill="#090b0a" stroke="#4ade80" stroke-width="2"/>
  <circle cx="66" cy="18" r="5" fill="#86efac"/>
  <circle cx="66" cy="102" r="5" fill="#86efac"/>
</svg>`,
	},
	{
		id: "arcane-gaze",
		name: "Arcane Gaze",
		category: "arcane",
		aspectRatio: 2.78,
		defaultScale: 0.34,
		imageSrc: resolveAssetUrl("/images/stickers/arcane-gaze.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 80">
  <defs>
    <radialGradient id="ag-flare" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="#4ade80"/>
      <stop offset="100%" stop-color="#16a34a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="52" cy="40" rx="44" ry="18" fill="url(#ag-flare)"/>
  <ellipse cx="140" cy="40" rx="44" ry="18" fill="url(#ag-flare)"/>
  <path d="M24 34l50 8-8 9-42-8zM168 34l-50 8 8 9 42-8z" fill="#ecfdf5"/>
</svg>`,
	},
	{
		id: "optic-beam",
		name: "Optic Beam",
		category: "arcane",
		aspectRatio: 1.74,
		defaultScale: 0.4,
		imageSrc: resolveAssetUrl("/images/stickers/optic-beam.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 100">
  <defs>
    <linearGradient id="ob-ray" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="22%" stop-color="#fca5a5"/>
      <stop offset="65%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="ob-core" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#991b1b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <polygon points="34,42 246,16 246,84 34,58" fill="url(#ob-ray)" fill-opacity="0.72"/>
  <polygon points="34,46 238,32 238,68 34,54" fill="url(#ob-ray)"/>
  <circle cx="36" cy="50" r="28" fill="url(#ob-core)"/>
  <ellipse cx="36" cy="50" rx="16" ry="7" fill="#ffffff"/>
</svg>`,
	},
	{
		id: "spider-sense",
		name: "Spider-Sense",
		category: "arcane",
		aspectRatio: 1,
		defaultScale: 0.34,
		imageSrc: resolveAssetUrl("/images/stickers/spider-sense.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 100">
  <path d="M22 76L8 56L28 48L14 26L40 24" fill="none" stroke="#facc15" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M40 70L28 54L46 46L34 28L56 26" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M188 76L202 56L182 48L196 26L170 24" fill="none" stroke="#facc15" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M170 70L182 54L164 46L176 28L154 26" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M74 22L88 8L105 24L122 8L136 22" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
	},
	{
		id: "kinetic-burst",
		name: "Kinetic Burst",
		category: "arcane",
		aspectRatio: 0.99,
		defaultScale: 0.3,
		imageSrc: resolveAssetUrl("/images/stickers/kinetic-burst.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="kb-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="35%" stop-color="#f0abfc"/>
      <stop offset="72%" stop-color="#d946ef" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#701a75" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="52" fill="url(#kb-glow)"/>
  <polygon points="60,8 69,44 106,24 78,56 112,72 74,74 86,110 58,82 32,108 44,72 8,66 44,54 20,24 52,44" fill="#fdf4ff" stroke="#c026d3" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`,
	},
	{
		id: "bifrost-flare",
		name: "Bifrost Flare",
		category: "arcane",
		aspectRatio: 1,
		defaultScale: 0.3,
		imageSrc: resolveAssetUrl("/images/stickers/bifrost-flare.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bf-prism" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="34%" stop-color="#4ade80"/>
      <stop offset="68%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#c084fc"/>
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="46" fill="none" stroke="url(#bf-prism)" stroke-width="5" stroke-dasharray="18 6"/>
  <path d="M60 6L68 52L114 60L68 68L60 114L52 68L6 60L52 52Z" fill="url(#bf-prism)" fill-opacity="0.9"/>
  <circle cx="60" cy="60" r="12" fill="#ffffff"/>
</svg>`,
	},
	{
		id: "supernova-flame",
		name: "Cosmic Flame",
		category: "arcane",
		aspectRatio: 1.02,
		defaultScale: 0.28,
		imageSrc: resolveAssetUrl("/images/stickers/supernova-flame.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 102 120">
  <defs>
    <linearGradient id="sf-fire" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#dc2626"/>
      <stop offset="50%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
  </defs>
  <path d="M52 6C64 26 88 44 86 72C84 96 68 112 51 112C32 112 16 96 16 74C16 54 30 42 36 28C38 40 44 42 46 34C48 24 46 14 52 6Z" fill="url(#sf-fire)" stroke="#7c2d12" stroke-width="2.5"/>
  <path d="M52 44C62 58 70 70 68 86C66 98 58 104 51 104C42 104 34 96 34 84C34 72 44 62 52 44Z" fill="#fef08a"/>
</svg>`,
	},
	{
		id: "incursion-rift",
		name: "Incursion Rift",
		category: "arcane",
		aspectRatio: 0.77,
		defaultScale: 0.26,
		imageSrc: resolveAssetUrl("/images/stickers/incursion-rift.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 86 120">
  <defs>
    <linearGradient id="ir-crack" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4ade80"/>
      <stop offset="50%" stop-color="#c084fc"/>
      <stop offset="100%" stop-color="#22c55e"/>
    </linearGradient>
  </defs>
  <path d="M46 6L26 38L54 50L18 82L48 92L34 114L66 86L38 74L70 42L44 30Z" fill="#070a09" stroke="url(#ir-crack)" stroke-width="4" stroke-linejoin="round"/>
  <path d="M46 12L30 38L52 50L24 80L46 90L38 108" fill="none" stroke="#ecfdf5" stroke-width="2"/>
</svg>`,
	},

	/* ======================================================================== */
	/* COMIC & MOVIE STAMPS (23)                                                */
	/* ======================================================================== */
	{
		id: "doomsday-title-badge",
		name: "DOOMSDAY Title",
		category: "stamps",
		aspectRatio: 6.56,
		defaultScale: 0.62,
		imageSrc: resolveAssetUrl("/images/stickers/doomsday-title-badge.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 328 50">
  <text x="164" y="38" text-anchor="middle" fill="#cbd5e1" stroke="#070a09" stroke-width="3" paint-order="stroke" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="38" letter-spacing="4">DOOMSDAY</text>
</svg>`,
	},
	{
		id: "opening-night",
		name: "Opening Night '26",
		category: "stamps",
		aspectRatio: 0.98,
		defaultScale: 0.3,
		imageSrc: resolveAssetUrl("/images/stickers/opening-night.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="52" fill="#0b100e" stroke="#cbd5e1" stroke-width="5"/>
  <circle cx="60" cy="60" r="45" fill="none" stroke="#22c55e" stroke-width="2.5"/>
  <text x="60" y="56" text-anchor="middle" fill="#f8fafc" font-family="Impact, Oswald, sans-serif" font-size="16" font-weight="800">OPENING NIGHT</text>
  <text x="60" y="76" text-anchor="middle" fill="#4ade80" font-family="monospace" font-size="12" font-weight="700">DEC 2026</text>
</svg>`,
	},
	{
		id: "no-spoilers",
		name: "No Spoilers",
		category: "stamps",
		aspectRatio: 3.39,
		defaultScale: 0.48,
		imageSrc: resolveAssetUrl("/images/stickers/no-spoilers.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 238 70">
  <rect x="4" y="4" width="230" height="62" rx="8" fill="#070a09" stroke="#22c55e" stroke-width="4"/>
  <text x="119" y="46" text-anchor="middle" fill="#cbd5e1" font-family="Impact, Oswald, sans-serif" font-size="32" font-weight="900" letter-spacing="2">NO SPOILERS</text>
</svg>`,
	},
	{
		id: "survived-incursion",
		name: "Survived Incursion",
		category: "stamps",
		aspectRatio: 2.26,
		defaultScale: 0.48,
		imageSrc: resolveAssetUrl("/images/stickers/survived-incursion.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 226 100">
  <rect x="4" y="4" width="218" height="92" rx="8" fill="#070a09" stroke="#22c55e" stroke-width="4"/>
  <text x="113" y="44" text-anchor="middle" fill="#e2e8f0" font-family="Impact, Oswald, sans-serif" font-size="24" font-weight="900">SURVIVED THE</text>
  <text x="113" y="78" text-anchor="middle" fill="#cbd5e1" font-family="Impact, Oswald, sans-serif" font-size="30" font-weight="900">INCURSION</text>
</svg>`,
	},
	{
		id: "earth-616-variant",
		name: "Earth-616 Variant",
		category: "stamps",
		aspectRatio: 2.99,
		defaultScale: 0.46,
		imageSrc: resolveAssetUrl("/images/stickers/earth-616-variant.webp"),
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80">
  <rect x="4" y="4" width="232" height="72" rx="10" fill="#0b100e" stroke="#22c55e" stroke-width="3.5"/>
  <text x="120" y="38" text-anchor="middle" fill="#f8fafc" font-family="Impact, Oswald, sans-serif" font-size="24" font-weight="800" letter-spacing="2">EARTH-616</text>
  <text x="120" y="60" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="13" font-weight="700" letter-spacing="4">VARIANT</text>
</svg>`,
	},
	{
		id: "comic-doom",
		name: "DOOM!",
		category: "stamps",
		aspectRatio: 1.45,
		defaultScale: 0.34,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 174 120">
  <polygon points="87,6 105,30 144,14 134,46 168,60 134,76 146,108 106,92 87,114 68,92 28,108 40,76 6,60 40,46 30,14 69,30" fill="#16a34a" stroke="#090b0a" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="87,18 101,38 130,26 122,50 148,60 122,72 130,96 101,84 87,102 73,84 44,96 52,72 26,60 52,50 44,26 73,38" fill="#090b0a"/>
  <text x="87" y="69" text-anchor="middle" fill="#f8fafc" stroke="#22c55e" stroke-width="1.2" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="34" letter-spacing="2" transform="rotate(-5 87 60)">DOOM!</text>
</svg>`,
	},
	{
		id: "comic-assemble",
		name: "ASSEMBLE!",
		category: "stamps",
		aspectRatio: 1.65,
		defaultScale: 0.38,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 198 120">
  <polygon points="99,8 122,26 168,14 156,46 192,62 154,78 166,108 120,94 99,112 78,94 32,108 44,78 6,62 42,46 30,14 76,26" fill="#dc2626" stroke="#090b0a" stroke-width="5" stroke-linejoin="round"/>
  <text x="99" y="69" text-anchor="middle" fill="#facc15" stroke="#090b0a" stroke-width="2" paint-order="stroke" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="27" letter-spacing="1.5" transform="rotate(-4 99 60)">ASSEMBLE!</text>
</svg>`,
	},
	{
		id: "comic-snap",
		name: "SNAP!",
		category: "stamps",
		aspectRatio: 1.45,
		defaultScale: 0.32,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 174 120">
  <polygon points="87,8 108,32 148,18 136,50 168,66 130,82 140,110 100,92 80,114 64,88 24,104 38,72 8,54 44,42 36,14 74,30" fill="#7c3aed" stroke="#090b0a" stroke-width="5" stroke-linejoin="round"/>
  <text x="87" y="71" text-anchor="middle" fill="#fde047" stroke="#090b0a" stroke-width="2.5" paint-order="stroke" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="36" letter-spacing="2" transform="rotate(5 87 60)">SNAP!</text>
</svg>`,
	},
	{
		id: "comic-krakoom",
		name: "KRAKOOM!",
		category: "stamps",
		aspectRatio: 1.7,
		defaultScale: 0.38,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 204 120">
  <polygon points="102,6 126,28 176,12 162,48 198,64 160,80 174,110 124,94 102,114 80,94 30,110 44,80 6,64 42,48 28,12 78,28" fill="#facc15" stroke="#090b0a" stroke-width="5" stroke-linejoin="round"/>
  <text x="102" y="70" text-anchor="middle" fill="#dc2626" stroke="#090b0a" stroke-width="2.2" paint-order="stroke" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="28" letter-spacing="1.5" transform="rotate(-3 102 60)">KRAKOOM!</text>
</svg>`,
	},
	{
		id: "comic-meanwhile",
		name: "MEANWHILE...",
		category: "stamps",
		aspectRatio: 2.6,
		defaultScale: 0.44,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 100">
  <g transform="rotate(-2.5 130 50)">
    <rect x="14" y="20" width="236" height="64" fill="#090b0a"/>
    <rect x="8" y="14" width="236" height="64" fill="#facc15" stroke="#090b0a" stroke-width="4"/>
    <text x="126" y="54" text-anchor="middle" fill="#090b0a" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="27" font-style="italic" letter-spacing="1.5">MEANWHILE...</text>
  </g>
</svg>`,
	},
	{
		id: "comic-issue-616",
		name: "ISSUE #616",
		category: "stamps",
		aspectRatio: 0.9,
		defaultScale: 0.24,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 120">
  <rect x="8" y="8" width="94" height="106" fill="#090b0a"/>
  <rect x="4" y="4" width="94" height="106" fill="#f8fafc" stroke="#090b0a" stroke-width="4"/>
  <rect x="4" y="4" width="94" height="30" fill="#dc2626" stroke="#090b0a" stroke-width="3"/>
  <text x="51" y="25" text-anchor="middle" fill="#ffffff" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="16" letter-spacing="1">DEC 2026</text>
  <text x="51" y="64" text-anchor="middle" fill="#090b0a" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="28">#616</text>
  <rect x="4" y="80" width="94" height="30" fill="#facc15" stroke="#090b0a" stroke-width="3"/>
  <text x="51" y="101" text-anchor="middle" fill="#090b0a" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="16" letter-spacing="1">12¢ · EARTH</text>
</svg>`,
	},
	{
		id: "stamp-variant",
		name: "VARIANT",
		category: "stamps",
		aspectRatio: 2.4,
		defaultScale: 0.4,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100">
  <g transform="rotate(-6 120 50)">
    <rect x="10" y="16" width="220" height="68" rx="8" fill="#450a0a" fill-opacity="0.88" stroke="#ef4444" stroke-width="4.5"/>
    <rect x="18" y="24" width="204" height="52" rx="4" fill="none" stroke="#fca5a5" stroke-width="1.5" stroke-dasharray="8 4"/>
    <text x="120" y="61" text-anchor="middle" fill="#fecaca" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="34" letter-spacing="5">VARIANT</text>
  </g>
</svg>`,
	},
	{
		id: "stamp-admit-one",
		name: "ADMIT ONE",
		category: "stamps",
		aspectRatio: 2.3,
		defaultScale: 0.42,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 100">
  <defs>
    <linearGradient id="ao-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
  </defs>
  <path d="M12 14h206v22a14 14 0 0 0 0 28v22H12V64a14 14 0 0 0 0-28Z" fill="#090d0b" stroke="url(#ao-gold)" stroke-width="4"/>
  <path d="M46 18v64M184 18v64" stroke="#d97706" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="4 4"/>
  <text x="115" y="48" text-anchor="middle" fill="#fef08a" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="22" letter-spacing="2">ADMIT ONE</text>
  <text x="115" y="70" text-anchor="middle" fill="#4ade80" font-family="monospace" font-weight="700" font-size="12" letter-spacing="1.5">IMAX · DEC 2026</text>
</svg>`,
	},
	{
		id: "stamp-doomsday-seal",
		name: "DOOMSDAY 2026",
		category: "stamps",
		aspectRatio: 1,
		defaultScale: 0.25,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="ds-rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="50%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="54" fill="#070a09" stroke="url(#ds-rim)" stroke-width="4"/>
  <circle cx="60" cy="60" r="45" fill="none" stroke="#22c55e" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="60" y="54" text-anchor="middle" fill="#f8fafc" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="16" letter-spacing="1.5">DOOMSDAY</text>
  <line x1="28" y1="62" x2="92" y2="62" stroke="#22c55e" stroke-width="2"/>
  <text x="60" y="80" text-anchor="middle" fill="#4ade80" font-family="monospace" font-weight="700" font-size="14" letter-spacing="2">DEC 2026</text>
</svg>`,
	},
	{
		id: "quote-my-xmen",
		name: "TO ME, MY X-MEN!",
		category: "stamps",
		aspectRatio: 2.8,
		defaultScale: 0.46,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 100">
  <g transform="rotate(-2 140 50)">
    <rect x="12" y="20" width="258" height="62" rx="6" fill="#090b0a"/>
    <rect x="6" y="14" width="258" height="62" rx="6" fill="#1d4ed8" stroke="#facc15" stroke-width="4"/>
    <text x="135" y="54" text-anchor="middle" fill="#facc15" stroke="#090b0a" stroke-width="1.5" paint-order="stroke" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="25" letter-spacing="1.5">TO ME, MY X-MEN!</text>
  </g>
</svg>`,
	},
	{
		id: "quote-all-day",
		name: "ALL DAY",
		category: "stamps",
		aspectRatio: 2.9,
		defaultScale: 0.46,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 100">
  <rect x="8" y="16" width="274" height="68" rx="8" fill="#0f172a" stroke="#e2e8f0" stroke-width="3.5"/>
  <rect x="8" y="16" width="274" height="10" rx="4" fill="#dc2626"/>
  <rect x="8" y="74" width="274" height="10" rx="4" fill="#2563eb"/>
  <text x="145" y="58" text-anchor="middle" fill="#f8fafc" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="22" letter-spacing="1.5">I CAN DO THIS ALL DAY</text>
</svg>`,
	},
	{
		id: "quote-on-your-left",
		name: "ON YOUR LEFT",
		category: "stamps",
		aspectRatio: 2.6,
		defaultScale: 0.4,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 100">
  <rect x="10" y="18" width="240" height="64" rx="32" fill="#070a09" stroke="#38bdf8" stroke-width="3.5"/>
  <circle cx="42" cy="50" r="8" fill="#38bdf8"/>
  <text x="142" y="58" text-anchor="middle" fill="#e0f2fe" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="24" letter-spacing="2">ON YOUR LEFT</text>
</svg>`,
	},
	{
		id: "quote-flame-on",
		name: "FLAME ON!",
		category: "stamps",
		aspectRatio: 1.75,
		defaultScale: 0.36,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 120">
  <polygon points="105,6 130,28 180,14 166,48 204,64 164,80 176,110 128,94 105,114 82,94 34,110 46,80 6,64 44,48 30,14 80,28" fill="#f97316" stroke="#090b0a" stroke-width="5" stroke-linejoin="round"/>
  <text x="105" y="70" text-anchor="middle" fill="#fef08a" stroke="#7c2d12" stroke-width="2.5" paint-order="stroke" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="29" letter-spacing="1.5" transform="rotate(-4 105 60)">FLAME ON!</text>
</svg>`,
	},
	{
		id: "quote-wakanda",
		name: "WAKANDA FOREVER",
		category: "stamps",
		aspectRatio: 2.8,
		defaultScale: 0.45,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 100">
  <polygon points="24,18 256,18 272,50 256,82 24,82 8,50" fill="#0c0914" stroke="#c084fc" stroke-width="4"/>
  <polygon points="30,26 250,26 262,50 250,74 30,74 18,50" fill="none" stroke="#e9d5ff" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="140" y="58" text-anchor="middle" fill="#f5d0fe" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="23" letter-spacing="2">WAKANDA FOREVER</text>
</svg>`,
	},
	{
		id: "sfx-snikt",
		name: "SNIKT!",
		category: "stamps",
		aspectRatio: 1.9,
		defaultScale: 0.34,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 100">
  <g transform="rotate(-8 95 50)">
    <path d="M12 68L178 24" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
    <path d="M20 80L184 38" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>
    <text x="95" y="64" text-anchor="middle" fill="#f8fafc" stroke="#0f172a" stroke-width="5" paint-order="stroke" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="40" font-style="italic" letter-spacing="3">SNIKT!</text>
  </g>
</svg>`,
	},
	{
		id: "tag-doomsday",
		name: "#DOOMSDAY",
		category: "stamps",
		aspectRatio: 2.7,
		defaultScale: 0.38,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 244 90">
  <rect x="8" y="14" width="228" height="62" rx="31" fill="#052e16" fill-opacity="0.94" stroke="#22c55e" stroke-width="4"/>
  <text x="122" y="55" text-anchor="middle" fill="#ecfdf5" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="28" letter-spacing="2">#DOOMSDAY</text>
</svg>`,
	},
	{
		id: "tag-team-doom",
		name: "#TEAMDOOM",
		category: "stamps",
		aspectRatio: 2.7,
		defaultScale: 0.38,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 244 90">
  <rect x="8" y="14" width="228" height="62" rx="12" fill="#090d0b" stroke="#cbd5e1" stroke-width="4"/>
  <text x="122" y="55" text-anchor="middle" fill="#4ade80" font-family="Impact, Oswald, sans-serif" font-weight="900" font-size="28" letter-spacing="2">#TEAMDOOM</text>
</svg>`,
	},
	{
		id: "tag-earth-616",
		name: "#EARTH616",
		category: "stamps",
		aspectRatio: 2.6,
		defaultScale: 0.36,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 234 90">
  <rect x="8" y="16" width="218" height="58" rx="8" fill="#0f172a" stroke="#facc15" stroke-width="3.5"/>
  <text x="117" y="54" text-anchor="middle" fill="#fde047" font-family="monospace" font-weight="800" font-size="24" letter-spacing="2">#EARTH616</text>
</svg>`,
	},
];
