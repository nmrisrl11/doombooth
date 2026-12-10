import { resolveAssetUrl } from "@/lib/assets";
import type { SuitTemplateDefinition } from "@/themes/types";

/**
 * Signature original fan-made Armored Emerald Hood & Cloak cutout (`1080×1350`, 4:5).
 * Uses an SVG `<mask>` to punch a true transparent oval face opening at `(540, 415)`
 * with a soft painted inner-hood shadow rim so any snapped or uploaded face blends
 * naturally behind the hood and forged-titanium armor.
 *
 * When the photorealistic WebP cutout (`/images/suits/monarch-suit.webp`) is generated
 * after image-gen quota resets, setting `imageSrc` upgrades it automatically via the
 * hybrid raster-with-SVG-fallback loader in `src/lib/renderer.ts`.
 */
export const DOOMSDAY_SUIT_TEMPLATE: SuitTemplateDefinition = {
	id: "monarch-emerald-cloak",
	name: "Armored Emerald Cloak",
	description:
		"Heavy Latverian emerald hood, brushed titanium pauldrons, and forged silver clasps.",
	imageSrc: resolveAssetUrl("/images/suits/monarch-suit.webp"),
	faceOpening: {
		cx: 0.5,
		cy: 0.326,
		rx: 0.152,
		ry: 0.172,
	},
	svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" fill="none">
		<defs>
			<!-- True alpha mask: white = opaque suit/backdrop, black = transparent face opening -->
			<mask id="suit-face-cutout">
				<rect width="1080" height="1350" fill="#FFFFFF" />
				<ellipse cx="540" cy="415" rx="166" ry="214" fill="#000000" />
			</mask>

			<!-- Deep obsidian citadel backdrop -->
			<radialGradient id="citadel-bg" cx="50%" cy="28%" r="76%">
				<stop offset="0%" stop-color="#143524" />
				<stop offset="46%" stop-color="#0A1410" />
				<stop offset="100%" stop-color="#050807" />
			</radialGradient>

			<!-- Emerald cloak wool gradients -->
			<linearGradient id="cloak-main" x1="540" y1="90" x2="540" y2="1220" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#15803D" />
				<stop offset="28%" stop-color="#0F5132" />
				<stop offset="68%" stop-color="#093320" />
				<stop offset="100%" stop-color="#051B11" />
			</linearGradient>

			<linearGradient id="cloak-fold-l" x1="180" y1="320" x2="460" y2="1080" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#22C55E" stop-opacity="0.34" />
				<stop offset="45%" stop-color="#14532D" stop-opacity="0.45" />
				<stop offset="100%" stop-color="#03120B" stop-opacity="0.85" />
			</linearGradient>

			<linearGradient id="cloak-fold-r" x1="900" y1="320" x2="620" y2="1080" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#22C55E" stop-opacity="0.34" />
				<stop offset="45%" stop-color="#14532D" stop-opacity="0.45" />
				<stop offset="100%" stop-color="#03120B" stop-opacity="0.85" />
			</linearGradient>

			<!-- Forged titanium armor gradients -->
			<linearGradient id="steel-plate" x1="260" y1="680" x2="820" y2="1120" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#94A3B8" />
				<stop offset="28%" stop-color="#475569" />
				<stop offset="62%" stop-color="#1E293B" />
				<stop offset="100%" stop-color="#0F172A" />
			</linearGradient>

			<linearGradient id="steel-highlight" x1="340" y1="640" x2="740" y2="780" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#E2E8F0" />
				<stop offset="50%" stop-color="#94A3B8" />
				<stop offset="100%" stop-color="#334155" />
			</linearGradient>

			<radialGradient id="clasp-gold" cx="35%" cy="30%" r="70%">
				<stop offset="0%" stop-color="#F8FAFC" />
				<stop offset="40%" stop-color="#CBD5E1" />
				<stop offset="78%" stop-color="#475569" />
				<stop offset="100%" stop-color="#0F172A" />
			</radialGradient>

			<!-- Soft inner hood shadow vignette around the transparent face hole -->
			<radialGradient id="hood-inner-shadow" cx="50%" cy="48%" r="54%">
				<stop offset="62%" stop-color="#020806" stop-opacity="0" />
				<stop offset="84%" stop-color="#020806" stop-opacity="0.58" />
				<stop offset="100%" stop-color="#020806" stop-opacity="0.96" />
			</radialGradient>

			<!-- Bottom footer scrim so frame title plate stays crisp -->
			<linearGradient id="bottom-scrim" x1="0" y1="980" x2="0" y2="1350" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#050807" stop-opacity="0" />
				<stop offset="52%" stop-color="#050807" stop-opacity="0.82" />
				<stop offset="100%" stop-color="#050807" stop-opacity="0.98" />
			</linearGradient>
		</defs>

		<!-- Masked Suit & Backdrop Layer (face opening is 100% transparent) -->
		<g mask="url(#suit-face-cutout)">
			<!-- Atmospheric fortress backdrop -->
			<rect width="1080" height="1350" fill="url(#citadel-bg)" />

			<!-- Subtle emerald energy aura behind hood -->
			<ellipse cx="540" cy="400" rx="340" ry="330" fill="#22C55E" fill-opacity="0.09" />

			<!-- Outer draped cloak shoulders & cape silhouette -->
			<path
				d="M540 94
				C375 94 268 196 244 352
				L204 590
				C116 646 54 734 26 862
				L0 1350 L1080 1350 L1054 862
				C1026 734 964 646 876 590
				L836 352
				C812 196 705 94 540 94 Z"
				fill="url(#cloak-main)"
			/>

			<!-- Hood drapery folds -->
			<path
				d="M540 118
				C392 118 296 212 276 356
				L248 566
				C306 598 358 632 396 680
				L356 410
				C356 268 432 184 540 184
				C648 184 724 268 724 410
				L684 680
				C722 632 774 598 832 566
				L804 356
				C784 212 688 118 540 118 Z"
				fill="#072819"
				fill-opacity="0.65"
			/>

			<!-- Left & right cloak drapery highlights -->
			<path d="M236 586 C158 666 112 812 88 1140 L272 1140 C268 890 296 730 342 644 Z" fill="url(#cloak-fold-l)" />
			<path d="M844 586 C922 666 968 812 992 1140 L808 1140 C812 890 784 730 738 644 Z" fill="url(#cloak-fold-r)" />

			<!-- Brushed titanium shoulder pauldrons -->
			<path
				d="M150 718
				C204 654 294 622 394 636
				L368 812
				C286 820 202 802 134 768 Z"
				fill="url(#steel-plate)"
				stroke="#94A3B8"
				stroke-opacity="0.45"
				stroke-width="3"
			/>
			<path
				d="M930 718
				C876 654 786 622 686 636
				L712 812
				C794 820 878 802 946 768 Z"
				fill="url(#steel-plate)"
				stroke="#94A3B8"
				stroke-opacity="0.45"
				stroke-width="3"
			/>

			<!-- Armored chestplate & tunic -->
			<path
				d="M342 652
				L540 706
				L738 652
				L786 1138
				L294 1138 Z"
				fill="url(#steel-plate)"
				stroke="#CBD5E1"
				stroke-opacity="0.3"
				stroke-width="3"
			/>

			<!-- Segmented chest armor lines & subtle emerald core seams -->
			<path d="M358 776 L540 824 L722 776" stroke="#CBD5E1" stroke-opacity="0.35" stroke-width="3.5" stroke-linecap="round" />
			<path d="M344 888 L540 932 L736 888" stroke="#94A3B8" stroke-opacity="0.28" stroke-width="3" stroke-linecap="round" />
			<path d="M540 706 L540 1070" stroke="#4ADE80" stroke-opacity="0.22" stroke-width="2.5" />

			<!-- Forged metallic gorget / collar framing the bottom of the face opening -->
			<path
				d="M362 612
				C412 664 472 690 540 690
				C608 690 668 664 718 612
				L742 668
				C684 724 616 752 540 752
				C464 752 396 724 338 668 Z"
				fill="url(#steel-highlight)"
				stroke="#E2E8F0"
				stroke-opacity="0.5"
				stroke-width="2.5"
			/>

			<!-- Twin forged-silver cloak clasps & chain -->
			<path d="M388 708 Q540 762 692 708" stroke="#CBD5E1" stroke-opacity="0.55" stroke-width="5" stroke-dasharray="10 8" stroke-linecap="round" />
			<circle cx="364" cy="696" r="36" fill="url(#clasp-gold)" stroke="#E2E8F0" stroke-opacity="0.65" stroke-width="3" />
			<circle cx="364" cy="696" r="16" fill="#0F172A" stroke="#4ADE80" stroke-opacity="0.55" stroke-width="2.5" />
			<circle cx="716" cy="696" r="36" fill="url(#clasp-gold)" stroke="#E2E8F0" stroke-opacity="0.65" stroke-width="3" />
			<circle cx="716" cy="696" r="16" fill="#0F172A" stroke="#4ADE80" stroke-opacity="0.55" stroke-width="2.5" />

			<!-- Emerald hood rim highlight -->
			<path
				d="M360 540
				C332 456 336 334 388 250
				C430 184 482 158 540 158
				C598 158 650 184 692 250
				C744 334 748 456 720 540"
				stroke="#4ADE80"
				stroke-opacity="0.34"
				stroke-width="6"
				stroke-linecap="round"
			/>

			<!-- Bottom darkroom scrim for legibility of bottom-plate stamp -->
			<rect x="0" y="980" width="1080" height="370" fill="url(#bottom-scrim)" />
		</g>

		<!-- Soft feathered inner-hood shadow rim OVER the edge of the user's face -->
		<ellipse cx="540" cy="415" rx="170" ry="218" fill="url(#hood-inner-shadow)" />
		<ellipse cx="540" cy="415" rx="166" ry="214" stroke="#04120B" stroke-width="8" />
	</svg>`,
};

/**
 * Sovereign White & Gold Cloak cutout (`1080×1350`, 4:5) — royal multiverse variant
 * with woven ivory hood, brushed platinum-and-gold armor, and ornate gold clasps.
 */
export const DOOMSDAY_SOVEREIGN_WHITE_SUIT: SuitTemplateDefinition = {
	id: "sovereign-white-cloak",
	name: "Sovereign White Cloak",
	description: "Ivory woven hood, platinum-and-gold engraved armor, and forged gold clasps.",
	imageSrc: resolveAssetUrl("/images/suits/sovereign-white-suit.webp"),
	faceOpening: {
		cx: 0.5,
		cy: 0.329,
		rx: 0.151,
		ry: 0.183,
	},
	svg: DOOMSDAY_SUIT_TEMPLATE.svg,
};

/**
 * Sanctum Mystic Cloak cutout (`1080×1350`, 4:5) — crimson-burgundy hooded high-collar cloak,
 * dark navy-obsidian mystic robes, weathered antique-bronze eye amulet, and candlelit sanctum backdrop.
 */
export const DOOMSDAY_SANCTUM_MYSTIC_SUIT: SuitTemplateDefinition = {
	id: "sanctum-mystic-cloak",
	name: "Sanctum Mystic Cloak",
	description: "Crimson high-collared hooded cloak, antique bronze amulet, and candlelit sanctum.",
	imageSrc: resolveAssetUrl("/images/suits/sanctum-mystic-suit.webp"),
	faceOpening: {
		cx: 0.498,
		cy: 0.307,
		rx: 0.138,
		ry: 0.167,
	},
	svg: DOOMSDAY_SUIT_TEMPLATE.svg,
};

/**
 * Vibranium Stealth Armor cutout (`1080×1350`, 4:5) — matte-obsidian micro-hexagonal armor,
 * forged silver ceremonial claw-collar accents, violet kinetic seams, and dark citadel backdrop.
 */
export const DOOMSDAY_VIBRANIUM_STEALTH_SUIT: SuitTemplateDefinition = {
	id: "vibranium-stealth-armor",
	name: "Vibranium Stealth Armor",
	description: "Matte-obsidian kinetic armor, forged silver claw collar, and violet seam glow.",
	imageSrc: resolveAssetUrl("/images/suits/vibranium-stealth-suit.webp"),
	faceOpening: {
		cx: 0.5,
		cy: 0.322,
		rx: 0.158,
		ry: 0.187,
	},
	svg: DOOMSDAY_SUIT_TEMPLATE.svg,
};

/**
 * Multiverse Flight Suit cutout (`1080×1350`, 4:5) — textured deep-cobalt and matte-white
 * ribbed tactical flight suit with brushed titanium collar hardware and cosmic observatory backdrop.
 */
export const DOOMSDAY_MULTIVERSE_FLIGHT_SUIT: SuitTemplateDefinition = {
	id: "multiverse-flight-suit",
	name: "Multiverse Flight Suit",
	description: "Cobalt and white ribbed flight suit, titanium collar ring, and cosmic observatory.",
	imageSrc: resolveAssetUrl("/images/suits/multiverse-flight-suit.webp"),
	faceOpening: {
		cx: 0.498,
		cy: 0.318,
		rx: 0.144,
		ry: 0.168,
	},
	svg: DOOMSDAY_SUIT_TEMPLATE.svg,
};

/**
 * Coven Crimson Cloak cutout (`1080×1350`, 4:5) — rust-crimson monastic hooded cloak,
 * hammered-bronze radial clasps & chain, articulated bronze collar, and golden stained glass.
 */
export const DOOMSDAY_COVEN_CRIMSON_SUIT: SuitTemplateDefinition = {
	id: "coven-crimson-cloak",
	name: "Coven Crimson Cloak",
	description: "Rust-crimson monastic hood, bronze radial clasps, and golden cathedral glass.",
	imageSrc: resolveAssetUrl("/images/suits/coven-crimson-suit.webp"),
	faceOpening: {
		cx: 0.496,
		cy: 0.32,
		rx: 0.141,
		ry: 0.168,
	},
	svg: DOOMSDAY_SUIT_TEMPLATE.svg,
};

/**
 * Coven Indigo Cloak cutout (`1080×1350`, 4:5) — midnight-indigo monastic hooded cloak,
 * antique-gold clasps & chain, engraved gold collar, and amber-emerald stained glass.
 */
export const DOOMSDAY_COVEN_INDIGO_SUIT: SuitTemplateDefinition = {
	id: "coven-indigo-cloak",
	name: "Coven Indigo Cloak",
	description: "Midnight-indigo monastic hood, antique gold clasps, and amber stained glass.",
	imageSrc: resolveAssetUrl("/images/suits/coven-indigo-suit.webp"),
	faceOpening: {
		cx: 0.499,
		cy: 0.319,
		rx: 0.144,
		ry: 0.169,
	},
	svg: DOOMSDAY_SUIT_TEMPLATE.svg,
};

/**
 * Coven Emerald Cloak cutout (`1080×1350`, 4:5) — forest-emerald monastic hooded cloak,
 * brushed-silver clasps & double chains, pewter collar, and emerald stained glass.
 */
export const DOOMSDAY_COVEN_EMERALD_SUIT: SuitTemplateDefinition = {
	id: "coven-emerald-cloak",
	name: "Coven Emerald Cloak",
	description: "Forest-emerald monastic hood, brushed silver chains, and emerald stained glass.",
	imageSrc: resolveAssetUrl("/images/suits/coven-emerald-suit.webp"),
	faceOpening: {
		cx: 0.498,
		cy: 0.32,
		rx: 0.144,
		ry: 0.169,
	},
	svg: DOOMSDAY_SUIT_TEMPLATE.svg,
};

export const DOOMSDAY_SUIT_TEMPLATES: readonly SuitTemplateDefinition[] = [
	DOOMSDAY_SUIT_TEMPLATE,
	DOOMSDAY_SOVEREIGN_WHITE_SUIT,
	DOOMSDAY_SANCTUM_MYSTIC_SUIT,
	DOOMSDAY_COVEN_CRIMSON_SUIT,
	DOOMSDAY_COVEN_INDIGO_SUIT,
	DOOMSDAY_COVEN_EMERALD_SUIT,
	DOOMSDAY_VIBRANIUM_STEALTH_SUIT,
	DOOMSDAY_MULTIVERSE_FLIGHT_SUIT,
];
