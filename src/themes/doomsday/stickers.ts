import type { StickerDefinition } from "@/themes/types";

export const DOOMSDAY_STICKERS: readonly StickerDefinition[] = [
	// ── MASKS & ARMOR (5) ─────────────────────────────────────────────
	{
		id: "iron-mask",
		name: "Forged Mask",
		category: "masks",
		aspectRatio: 0.85,
		defaultScale: 0.34,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 200">
  <defs>
    <linearGradient id="im-steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="50%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
    <linearGradient id="im-dark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <path d="M85 8 L148 34 L156 108 L132 168 L85 192 L38 168 L14 108 L22 34 Z" fill="url(#im-steel)" stroke="#070a09" stroke-width="5" stroke-linejoin="round"/>
  <path d="M85 8 L148 34 L156 108 L132 168 L85 192 Z" fill="url(#im-dark)" opacity="0.38"/>
  <path d="M26 64 L85 80 L144 64 L138 96 L85 104 L32 96 Z" fill="#070a09"/>
  <polygon points="36,75 74,83 68,94 38,89" fill="#4ade80"/>
  <polygon points="134,75 96,83 102,94 132,89" fill="#4ade80"/>
  <path d="M52 132 L118 132 L112 162 L58 162 Z" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.5"/>
  <line x1="66" y1="132" x2="66" y2="162" stroke="#94a3b8" stroke-width="3"/>
  <line x1="85" y1="132" x2="85" y2="162" stroke="#94a3b8" stroke-width="3"/>
  <line x1="104" y1="132" x2="104" y2="162" stroke="#94a3b8" stroke-width="3"/>
  <circle cx="38" cy="44" r="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>
  <circle cx="132" cy="44" r="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>
  <circle cx="32" cy="120" r="3.5" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>
  <circle cx="138" cy="120" r="3.5" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>
</svg>`,
	},
	{
		id: "cloak-hood",
		name: "Emerald Hood",
		category: "masks",
		aspectRatio: 1.05,
		defaultScale: 0.56,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 200">
  <defs>
    <linearGradient id="ch-cloak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#16a34a"/>
      <stop offset="55%" stop-color="#0d4a26"/>
      <stop offset="100%" stop-color="#052112"/>
    </linearGradient>
  </defs>
  <path d="M105 8 C166 10 198 62 202 184 L160 192 C158 112 146 58 105 56 C64 58 52 112 50 192 L8 184 C12 62 44 10 105 8 Z" fill="url(#ch-cloak)" stroke="#070a09" stroke-width="5" stroke-linejoin="round"/>
  <path d="M105 26 C150 28 176 74 180 184" fill="none" stroke="#4ade80" stroke-width="3" opacity="0.55"/>
  <path d="M105 26 C60 28 34 74 30 184" fill="none" stroke="#052112" stroke-width="5" opacity="0.6"/>
  <polygon points="105,8 122,36 105,46 88,36" fill="#22c55e" opacity="0.45"/>
</svg>`,
	},
	{
		id: "emerald-eyes",
		name: "Arcane Gaze",
		category: "masks",
		aspectRatio: 2.5,
		defaultScale: 0.36,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 100">
  <defs>
    <radialGradient id="ee-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ecfdf5"/>
      <stop offset="45%" stop-color="#4ade80"/>
      <stop offset="100%" stop-color="#16a34a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="64" cy="50" rx="54" ry="26" fill="url(#ee-glow)"/>
  <ellipse cx="186" cy="50" rx="54" ry="26" fill="url(#ee-glow)"/>
  <polygon points="24,42 98,54 88,66 30,57" fill="#dcfce7" stroke="#22c55e" stroke-width="2.5"/>
  <polygon points="226,42 152,54 162,66 220,57" fill="#dcfce7" stroke="#22c55e" stroke-width="2.5"/>
  <line x1="6" y1="49" x2="112" y2="57" stroke="#bbf7d0" stroke-width="2" opacity="0.8"/>
  <line x1="244" y1="49" x2="138" y2="57" stroke="#bbf7d0" stroke-width="2" opacity="0.8"/>
</svg>`,
	},
	{
		id: "armor-crest",
		name: "Latverian Clasp",
		category: "masks",
		aspectRatio: 1,
		defaultScale: 0.22,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
  <defs>
    <linearGradient id="ac-rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="50%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
  </defs>
  <polygon points="80,8 144,44 144,116 80,152 16,116 16,44" fill="url(#ac-rim)" stroke="#070a09" stroke-width="5"/>
  <polygon points="80,24 130,52 130,108 80,136 30,108 30,52" fill="#0d1311" stroke="#4ade80" stroke-width="3"/>
  <polygon points="80,40 112,80 80,120 48,80" fill="#16a34a" stroke="#dcfce7" stroke-width="2.5"/>
  <circle cx="80" cy="80" r="10" fill="#f8fafc"/>
</svg>`,
	},
	{
		id: "doom-crown",
		name: "Iron Crown",
		category: "masks",
		aspectRatio: 1.6,
		defaultScale: 0.34,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150">
  <defs>
    <linearGradient id="dc-metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="55%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <path d="M24 128 L12 42 L68 78 L120 14 L172 78 L228 42 L216 128 Z" fill="url(#dc-metal)" stroke="#070a09" stroke-width="6" stroke-linejoin="round"/>
  <rect x="24" y="114" width="192" height="22" rx="4" fill="#111715" stroke="#cbd5e1" stroke-width="3"/>
  <polygon points="120,46 134,76 120,98 106,76" fill="#22c55e" stroke="#dcfce7" stroke-width="2"/>
  <circle cx="64" cy="125" r="5" fill="#4ade80"/>
  <circle cx="120" cy="125" r="6" fill="#4ade80"/>
  <circle cx="176" cy="125" r="5" fill="#4ade80"/>
</svg>`,
	},

	// ── ARCANE & ENERGY (5) ───────────────────────────────────────────
	{
		id: "runic-circle",
		name: "Runic Seal",
		category: "arcane",
		aspectRatio: 1,
		defaultScale: 0.36,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <circle cx="100" cy="100" r="90" fill="none" stroke="#22c55e" stroke-width="4"/>
  <circle cx="100" cy="100" r="78" fill="none" stroke="#4ade80" stroke-width="2" stroke-dasharray="10 6"/>
  <circle cx="100" cy="100" r="54" fill="none" stroke="#22c55e" stroke-width="2.5"/>
  <polygon points="100,22 168,140 32,140" fill="none" stroke="#4ade80" stroke-width="3"/>
  <polygon points="100,178 168,60 32,60" fill="none" stroke="#4ade80" stroke-width="3"/>
  <polygon points="100,46 154,100 100,154 46,100" fill="rgba(22,163,74,0.18)" stroke="#bbf7d0" stroke-width="2"/>
  <circle cx="100" cy="100" r="14" fill="#4ade80"/>
  <circle cx="100" cy="100" r="6" fill="#f8fafc"/>
</svg>`,
	},
	{
		id: "emerald-spark",
		name: "Jade Lightning",
		category: "arcane",
		aspectRatio: 0.72,
		defaultScale: 0.24,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 200">
  <polygon points="92,6 22,108 72,108 48,194 126,84 78,84" fill="#16a34a" stroke="#4ade80" stroke-width="6" stroke-linejoin="round"/>
  <polygon points="86,26 38,100 78,100 60,170 112,92 74,92" fill="#dcfce7"/>
</svg>`,
	},
	{
		id: "portal-rift",
		name: "Incursion Rift",
		category: "arcane",
		aspectRatio: 0.75,
		defaultScale: 0.34,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 200">
  <defs>
    <linearGradient id="pr-core" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4ade80"/>
      <stop offset="50%" stop-color="#052e16"/>
      <stop offset="100%" stop-color="#22c55e"/>
    </linearGradient>
  </defs>
  <polygon points="82,4 114,54 96,94 134,132 76,196 34,142 54,104 20,62" fill="#22c55e" opacity="0.35"/>
  <polygon points="80,14 102,58 84,96 116,134 74,186 48,140 66,102 38,64" fill="url(#pr-core)" stroke="#bbf7d0" stroke-width="3.5" stroke-linejoin="round"/>
  <polyline points="78,24 68,74 90,108 66,144 74,176" fill="none" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>
</svg>`,
	},
	{
		id: "energy-orb",
		name: "Arcane Orb",
		category: "arcane",
		aspectRatio: 1,
		defaultScale: 0.28,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
  <defs>
    <radialGradient id="eo-core" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="32%" stop-color="#4ade80"/>
      <stop offset="72%" stop-color="#16a34a" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#16a34a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="90" cy="90" r="76" fill="url(#eo-core)"/>
  <ellipse cx="90" cy="90" rx="74" ry="26" transform="rotate(-24 90 90)" fill="none" stroke="#cbd5e1" stroke-width="3"/>
  <ellipse cx="90" cy="90" rx="74" ry="26" transform="rotate(34 90 90)" fill="none" stroke="#bbf7d0" stroke-width="2.5"/>
  <circle cx="90" cy="90" r="24" fill="#dcfce7"/>
</svg>`,
	},
	{
		id: "shatter-shards",
		name: "Reality Shards",
		category: "arcane",
		aspectRatio: 1.35,
		defaultScale: 0.34,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 216 160">
  <polygon points="18,92 66,22 104,76 58,128" fill="#111715" stroke="#4ade80" stroke-width="3.5"/>
  <polygon points="98,28 164,12 146,84 106,68" fill="#1b2421" stroke="#cbd5e1" stroke-width="3"/>
  <polygon points="122,94 202,64 184,144 134,136" fill="#070a09" stroke="#22c55e" stroke-width="3.5"/>
  <polygon points="72,118 112,102 106,150" fill="#4ade80"/>
  <polygon points="172,22 204,18 192,46" fill="#cbd5e1"/>
</svg>`,
	},

	// ── HYPE STAMPS (6) ───────────────────────────────────────────────
	{
		id: "stamp-doom-is-coming",
		name: "DOOM IS COMING",
		category: "stamps",
		aspectRatio: 3.1,
		defaultScale: 0.56,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 310 100">
  <rect x="6" y="10" width="298" height="80" rx="10" fill="#070a09" stroke="#cbd5e1" stroke-width="4"/>
  <rect x="14" y="18" width="282" height="64" rx="6" fill="none" stroke="#16a34a" stroke-width="2"/>
  <text x="155" y="57" text-anchor="middle" fill="#f8fafc" font-family="'Arial Black', Impact, sans-serif" font-size="25" font-weight="900" letter-spacing="2">DOOM IS COMING</text>
  <rect x="70" y="68" width="170" height="4" fill="#22c55e"/>
</svg>`,
	},
	{
		id: "stamp-variant-detected",
		name: "VARIANT DETECTED",
		category: "stamps",
		aspectRatio: 3.2,
		defaultScale: 0.54,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100">
  <rect x="6" y="12" width="308" height="76" rx="8" fill="#0b100e" stroke="#ef4444" stroke-width="3.5"/>
  <circle cx="34" cy="50" r="8" fill="#ef4444"/>
  <text x="54" y="45" fill="#f8fafc" font-family="ui-monospace, Consolas, monospace" font-size="22" font-weight="700" letter-spacing="1.5">VARIANT DETECTED</text>
  <text x="54" y="69" fill="#4ade80" font-family="ui-monospace, Consolas, monospace" font-size="13" font-weight="600" letter-spacing="2">ALERT // TIMELINE BREACH</text>
</svg>`,
	},
	{
		id: "stamp-opening-weekend",
		name: "OPENING WEEKEND",
		category: "stamps",
		aspectRatio: 2.8,
		defaultScale: 0.5,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 100">
  <path d="M18 12 H262 V36 A14 14 0 0 0 262 64 V88 H18 V64 A14 14 0 0 0 18 36 Z" fill="#0d2818" stroke="#4ade80" stroke-width="3.5"/>
  <line x1="60" y1="18" x2="60" y2="82" stroke="#4ade80" stroke-width="2" stroke-dasharray="6 5"/>
  <text x="38" y="56" text-anchor="middle" fill="#cbd5e1" font-family="ui-monospace, Consolas, monospace" font-size="14" font-weight="700" transform="rotate(-90 38 50)">DEC</text>
  <text x="166" y="47" text-anchor="middle" fill="#f8fafc" font-family="'Arial Black', Impact, sans-serif" font-size="19" font-weight="900" letter-spacing="1">OPENING WEEKEND</text>
  <text x="166" y="70" text-anchor="middle" fill="#4ade80" font-family="ui-monospace, Consolas, monospace" font-size="13" font-weight="700" letter-spacing="2.5">ADMIT ONE · 2026</text>
</svg>`,
	},
	{
		id: "stamp-earth-616",
		name: "EARTH-616",
		category: "stamps",
		aspectRatio: 2.9,
		defaultScale: 0.42,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 100">
  <rect x="8" y="16" width="274" height="68" rx="34" fill="#070a09" stroke="#22c55e" stroke-width="4"/>
  <circle cx="44" cy="50" r="8" fill="#4ade80"/>
  <text x="158" y="58" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace, Consolas, monospace" font-size="28" font-weight="700" letter-spacing="3">EARTH-616</text>
</svg>`,
	},
	{
		id: "stamp-comic-burst",
		name: "DOOM! Burst",
		category: "stamps",
		aspectRatio: 1.35,
		defaultScale: 0.34,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 216 160">
  <polygon points="108,6 132,42 178,20 166,64 210,80 166,102 184,144 134,124 108,154 82,124 32,144 50,102 6,80 50,64 38,20 84,42" fill="#16a34a" stroke="#f8fafc" stroke-width="4" stroke-linejoin="round"/>
  <polygon points="108,24 126,52 162,38 152,70 184,82 152,96 162,126 126,112 108,136 90,112 54,126 64,96 32,82 64,70 54,38 90,52" fill="#070a09"/>
  <text x="108" y="92" text-anchor="middle" fill="#4ade80" font-family="'Arial Black', Impact, sans-serif" font-size="30" font-weight="900" letter-spacing="1.5">DOOM!</text>
</svg>`,
	},
	{
		id: "stamp-dec-2026",
		name: "DEC 2026",
		category: "stamps",
		aspectRatio: 2.5,
		defaultScale: 0.4,
		svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 100">
  <rect x="6" y="10" width="238" height="80" rx="6" fill="rgba(7,10,9,0.9)" stroke="#cbd5e1" stroke-width="3"/>
  <line x1="24" y1="26" x2="226" y2="26" stroke="#22c55e" stroke-width="2.5"/>
  <text x="125" y="61" text-anchor="middle" fill="#f8fafc" font-family="'Arial Black', Impact, sans-serif" font-size="34" font-weight="900" letter-spacing="4">DEC 2026</text>
  <line x1="24" y1="74" x2="226" y2="74" stroke="#22c55e" stroke-width="2.5"/>
</svg>`,
	},
];
