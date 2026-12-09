import { traceRoundedRect } from "@/lib/canvas-utils";
import { computeCoverCrop } from "@/lib/layouts";
import type { FrameDefinition, FrameDrawContext } from "@/themes/types";

const FONT_DISPLAY = '"Oswald Variable", "Oswald", sans-serif';
const FONT_REGAL = '"Cinzel Variable", "Cinzel", serif';
const FONT_SANS = '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", sans-serif';
const FONT_MONO = '"JetBrains Mono Variable", "JetBrains Mono", monospace';

/**
 * Renders a discreet, smart low-opacity DOOMBOOTH site credit centered
 * inside the dedicated bottom margin strictly below `layout.footerRect`.
 */
function drawBottomWatermark(
	ctx: CanvasRenderingContext2D,
	layout: FrameDrawContext["layout"],
	watermark: string,
): void {
	if (!watermark) return;
	const { footerRect } = layout;
	const footerBottom = footerRect.y + footerRect.height;
	const bottomMargin = layout.height - footerBottom;
	const watermarkY = footerBottom + Math.max(12, bottomMargin * 0.52);
	const isStrip = layout.id === "strip-4";

	ctx.save();
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
	ctx.shadowBlur = 4;
	ctx.shadowOffsetY = 1;
	ctx.fillStyle = "rgba(226, 232, 240, 0.38)";
	ctx.font = `500 ${isStrip ? 11 : 15}px ${FONT_SANS}`;
	ctx.fillText(watermark, layout.width / 2, watermarkY, footerRect.width - 16);
	ctx.restore();
}

function drawCoverBackdrop(
	context: FrameDrawContext,
	fallbackColors: readonly [string, string, string],
	dimAlpha = 0.14,
): void {
	const { ctx, layout, backdropImage } = context;
	const grad = ctx.createLinearGradient(0, 0, 0, layout.height);
	grad.addColorStop(0, fallbackColors[0]);
	grad.addColorStop(0.5, fallbackColors[1]);
	grad.addColorStop(1, fallbackColors[2]);
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, layout.width, layout.height);

	if (!backdropImage) return;
	const srcW = backdropImage.naturalWidth || backdropImage.width;
	const srcH = backdropImage.naturalHeight || backdropImage.height;
	if (srcW <= 0 || srcH <= 0) return;

	const crop = computeCoverCrop(srcW, srcH, layout.width, layout.height);
	ctx.save();
	ctx.drawImage(
		backdropImage,
		crop.sx,
		crop.sy,
		crop.sWidth,
		crop.sHeight,
		0,
		0,
		layout.width,
		layout.height,
	);
	if (dimAlpha > 0) {
		ctx.fillStyle = `rgba(5, 8, 7, ${dimAlpha})`;
		ctx.fillRect(0, 0, layout.width, layout.height);
	}
	ctx.restore();
}

/**
 * Shared clean cinematic poster overlay modeled on IMAX Theatrical:
 * - Zero redundant outer perimeter lines or clashing corner ticks
 * - Single razor-clean border hugging each photo slot's exact radius
 * - Adaptive dark legibility scrim + crisp text shadow so kicker, title, and stamp
 *   stay effortlessly readable over any bright/busy artwork backdrop
 */
function drawCinematicPosterOverlay(
	context: FrameDrawContext,
	options: {
		readonly topTagline?: string;
		readonly footerKicker?: string;
		readonly slotBorderColor: string;
		readonly titleFont: string;
		readonly titleColor: string;
		readonly accentColor: string;
		readonly stampColor: string;
		readonly fallbackStamp: string;
	},
): void {
	const { ctx, layout, titleText, stampText, watermark } = context;
	const { footerRect } = layout;
	const cx = layout.width / 2;
	const isStrip = layout.id === "strip-4";
	const topSpace = layout.slots[0].y;

	ctx.save();

	// 1. Subtle adaptive top legibility scrim when top tagline is shown
	if (options.topTagline && topSpace >= 42) {
		const topScrim = ctx.createLinearGradient(0, 0, 0, topSpace);
		topScrim.addColorStop(0, "rgba(5, 8, 7, 0.72)");
		topScrim.addColorStop(1, "rgba(5, 8, 7, 0)");
		ctx.fillStyle = topScrim;
		ctx.fillRect(0, 0, layout.width, topSpace);

		ctx.save();
		ctx.shadowColor = "rgba(0, 0, 0, 0.88)";
		ctx.shadowBlur = 8;
		ctx.shadowOffsetY = 1;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = "rgba(241, 245, 249, 0.88)";
		ctx.font = `600 ${isStrip ? 10 : topSpace >= 100 ? 15 : 12}px ${FONT_MONO}`;
		ctx.fillText(options.topTagline, cx, topSpace * 0.52);
		ctx.restore();
	}

	// 2. Single clean hairline hugging each photo slot's exact radius
	ctx.strokeStyle = options.slotBorderColor;
	ctx.lineWidth = isStrip ? 1.5 : 2;
	for (const slot of layout.slots) {
		traceRoundedRect(ctx, slot);
		ctx.stroke();
	}

	// 3. Adaptive dark legibility gradient scrim behind footer text
	const scrimTop = Math.max(0, footerRect.y - 20);
	const footerScrim = ctx.createLinearGradient(0, scrimTop, 0, layout.height);
	footerScrim.addColorStop(0, "rgba(5, 8, 7, 0)");
	footerScrim.addColorStop(0.28, "rgba(5, 8, 7, 0.62)");
	footerScrim.addColorStop(1, "rgba(5, 8, 7, 0.86)");
	ctx.fillStyle = footerScrim;
	ctx.fillRect(0, scrimTop, layout.width, layout.height - scrimTop);

	// 4. High-contrast editable footer typography + subtle bottom-edge site watermark
	const titleSize = isStrip ? 28 : Math.round(footerRect.height * 0.25);
	const stampSize = isStrip ? 11 : Math.max(13, Math.round(footerRect.height * 0.11));
	const effectiveTitle = titleText.toUpperCase();
	const effectiveStamp = stampText.toUpperCase();
	const hasKicker = Boolean(options.footerKicker && footerRect.height >= 150 && effectiveTitle);
	const maxTextWidth = Math.max(160, footerRect.width - 24);

	ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
	ctx.shadowBlur = 10;
	ctx.shadowOffsetY = 2;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";

	if (hasKicker && options.footerKicker) {
		ctx.fillStyle = "rgba(241, 245, 249, 0.88)";
		ctx.font = `600 ${isStrip ? 10 : 12}px ${FONT_MONO}`;
		ctx.fillText(options.footerKicker, cx, footerRect.y + footerRect.height * 0.14, maxTextWidth);
	}

	if (effectiveTitle) {
		ctx.fillStyle = options.titleColor;
		ctx.font = `800 ${titleSize}px ${options.titleFont}`;
		const titleY = hasKicker
			? footerRect.y + footerRect.height * 0.4
			: footerRect.y + footerRect.height * (effectiveStamp ? 0.34 : 0.46);
		ctx.fillText(effectiveTitle, cx, titleY, maxTextWidth);
	}

	if (effectiveTitle && effectiveStamp) {
		const barY = hasKicker
			? footerRect.y + footerRect.height * 0.56
			: footerRect.y + footerRect.height * 0.52;
		ctx.fillStyle = options.accentColor;
		ctx.fillRect(cx - 32, barY, 64, 2.5);
	}

	if (effectiveStamp) {
		ctx.fillStyle = options.stampColor;
		ctx.font = `600 ${stampSize}px ${FONT_MONO}`;
		const stampY = effectiveTitle
			? footerRect.y + footerRect.height * 0.78
			: footerRect.y + footerRect.height * 0.5;
		ctx.fillText(effectiveStamp, cx, stampY, maxTextWidth);
	}

	ctx.restore();
	drawBottomWatermark(ctx, layout, watermark);
}

function createCinematicFrame(config: {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	readonly materialTag: string;
	readonly accentHex: string;
	readonly backdropSrc: string;
	readonly thumbnailPosition: "top" | "center" | "bottom";
	readonly fallbackColors: readonly [string, string, string];
	readonly dimAlpha?: number;
	readonly topTagline: string;
	readonly footerKicker: string;
	readonly slotBorderColor: string;
	readonly titleFont: string;
	readonly titleColor?: string;
	readonly stampColor?: string;
	readonly fallbackStamp: string;
}): FrameDefinition {
	return {
		id: config.id,
		name: config.name,
		description: config.description,
		materialTag: config.materialTag,
		accentHex: config.accentHex,
		backdropSrc: config.backdropSrc,
		thumbnailPosition: config.thumbnailPosition,
		drawBackground: (context) =>
			drawCoverBackdrop(context, config.fallbackColors, config.dimAlpha ?? 0.14),
		drawOverlay: (context) =>
			drawCinematicPosterOverlay(context, {
				topTagline: config.topTagline,
				footerKicker: config.footerKicker,
				slotBorderColor: config.slotBorderColor,
				titleFont: config.titleFont,
				titleColor: config.titleColor ?? "#f8fafc",
				accentColor: config.accentHex,
				stampColor: config.stampColor ?? "#f1f5f9",
				fallbackStamp: config.fallbackStamp,
			}),
	};
}

/* -------------------------------------------------------------------------- */
/* Comic Splash #616 — Real illustrated comic-book splash art backdrop        */
/* -------------------------------------------------------------------------- */

function drawComicSplashBackground(context: FrameDrawContext): void {
	const { ctx, layout } = context;
	const shadowOffset = layout.id === "strip-4" ? 5 : 7;

	drawCoverBackdrop(context, ["#111827", "#1e293b", "#0f172a"], 0.08);

	ctx.save();
	ctx.fillStyle = "#090b0a";
	for (const slot of layout.slots) {
		ctx.fillRect(slot.x + shadowOffset, slot.y + shadowOffset, slot.width, slot.height);
	}
	ctx.restore();
}

function drawComicSplashOverlay(context: FrameDrawContext): void {
	const { ctx, layout, titleText, stampText, watermark } = context;
	const isStrip = layout.id === "strip-4";
	const { footerRect } = layout;
	const cx = footerRect.x + footerRect.width / 2;

	ctx.save();
	ctx.strokeStyle = "#090b0a";
	ctx.lineWidth = isStrip ? 4 : 5;
	for (const slot of layout.slots) {
		ctx.strokeRect(slot.x, slot.y, slot.width, slot.height);
	}

	const effectiveTitle = titleText.toUpperCase();
	const effectiveStamp = stampText.toUpperCase();

	if (effectiveTitle || effectiveStamp) {
		const barX = footerRect.x;
		const barY = footerRect.y + 8;
		const barW = footerRect.width;
		const barH = footerRect.height - 16;

		ctx.fillStyle = "#090b0a";
		ctx.fillRect(barX + 5, barY + 5, barW, barH);
		ctx.fillStyle = "#0f1412";
		ctx.fillRect(barX, barY, barW, barH);
		ctx.strokeStyle = "#090b0a";
		ctx.lineWidth = 4;
		ctx.strokeRect(barX, barY, barW, barH);

		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		if (effectiveTitle) {
			const titleSize = isStrip ? 28 : Math.round(barH * 0.34);
			ctx.fillStyle = "#f8fafc";
			ctx.font = `800 ${titleSize}px ${FONT_DISPLAY}`;
			ctx.fillText(
				effectiveTitle,
				cx,
				effectiveStamp ? barY + barH * 0.34 : barY + barH * 0.5,
				barW - 28,
			);
		}

		if (effectiveStamp) {
			const pillW = Math.min(
				barW - 44,
				Math.max(200, effectiveStamp.length * (isStrip ? 11 : 13) + 32),
			);
			const pillH = isStrip ? 24 : 30;
			const px = cx - pillW / 2;
			const py = effectiveTitle ? barY + barH * 0.6 : barY + (barH - pillH) / 2;
			ctx.fillStyle = "#facc15";
			ctx.fillRect(px, py, pillW, pillH);
			ctx.strokeStyle = "#090b0a";
			ctx.lineWidth = 2.5;
			ctx.strokeRect(px, py, pillW, pillH);

			ctx.fillStyle = "#090b0a";
			ctx.font = `700 ${isStrip ? 11 : 13}px ${FONT_MONO}`;
			ctx.fillText(effectiveStamp, cx, py + pillH / 2 + 1, pillW - 16);
		}
	}

	ctx.restore();
	drawBottomWatermark(ctx, layout, watermark);
}

/* -------------------------------------------------------------------------- */
/* 16 Curated Avengers: Doomsday Theatrical, Comic & Character Power Frames   */
/* -------------------------------------------------------------------------- */

export const DOOMSDAY_FRAMES: readonly FrameDefinition[] = [
	createCinematicFrame({
		id: "imax-poster",
		name: "IMAX Theatrical",
		description: "Blockbuster key-art smoke backdrop with clean theatrical billing block.",
		materialTag: "Key Art · Billing",
		accentHex: "#4ade80",
		backdropSrc: "/images/frames/imax-backdrop.webp",
		thumbnailPosition: "bottom",
		fallbackColors: ["#050706", "#0d1f16", "#040605"],
		dimAlpha: 0.12,
		topTagline: "FILMED FOR IMAX  ·  MULTIVERSE EVENT",
		footerKicker: "STEP INTO THE INCURSION",
		slotBorderColor: "rgba(226, 232, 240, 0.46)",
		titleFont: FONT_REGAL,
		fallbackStamp: "ONLY IN THEATERS · DEC 2026",
	}),
	createCinematicFrame({
		id: "doom-sovereign",
		name: "Doom Sovereign",
		description: "Forged titanium armor bevels woven with crackling emerald arcane lightning.",
		materialTag: "Arcane · Lightning",
		accentHex: "#22c55e",
		backdropSrc: "/images/frames/doom-sovereign-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#07170e", "#060908", "#0a2214"],
		dimAlpha: 0.14,
		topTagline: "LATVERIAN SOVEREIGN  ·  ARCANE ARMOR",
		footerKicker: "KNEEL BEFORE DOOM",
		slotBorderColor: "rgba(74, 222, 128, 0.56)",
		titleFont: FONT_REGAL,
		titleColor: "#f0fdf4",
		stampColor: "#86efac",
		fallbackStamp: "DOOMSDAY · DEC 2026",
	}),
	createCinematicFrame({
		id: "latverian-citadel",
		name: "Latverian Citadel",
		description: "Emerald fortress atmosphere with single jade slot hairline and serif lockup.",
		materialTag: "Citadel Art · Jade",
		accentHex: "#22c55e",
		backdropSrc: "/images/frames/citadel-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#0b2417", "#06110c", "#092114"],
		dimAlpha: 0.16,
		topTagline: "LATVERIA  ·  SOVEREIGN EDITION",
		footerKicker: "ALL ROADS LEAD TO DOOM",
		slotBorderColor: "rgba(74, 222, 128, 0.52)",
		titleFont: FONT_REGAL,
		stampColor: "#bbf7d0",
		fallbackStamp: "DEC 2026 · EARTH-616",
	}),
	createCinematicFrame({
		id: "multiverse-incursion",
		name: "Multiverse Incursion",
		description: "Cosmic fractured portal backdrop with crisp dimensional framing.",
		materialTag: "Cosmic Rift · 616",
		accentHex: "#a855f7",
		backdropSrc: "/images/frames/incursion-backdrop.webp",
		thumbnailPosition: "bottom",
		fallbackColors: ["#0b1a14", "#070a09", "#180c24"],
		dimAlpha: 0.16,
		topTagline: "INCURSION EVENT  ·  EARTH-616",
		footerKicker: "WORLDS COLLIDE",
		slotBorderColor: "rgba(74, 222, 128, 0.48)",
		titleFont: FONT_DISPLAY,
		fallbackStamp: "TIMELINE BREACH · DEC 2026",
	}),
	{
		id: "comic-splash-616",
		name: "Comic Splash #616",
		description: "Illustrated comic-book splash art with sharp ink panels and yellow caption.",
		materialTag: "Comic Art · Ink",
		accentHex: "#facc15",
		backdropSrc: "/images/frames/comic-splash-backdrop.webp",
		thumbnailPosition: "top",
		slotRadiusOverride: 0,
		drawBackground: drawComicSplashBackground,
		drawOverlay: drawComicSplashOverlay,
	},
	createCinematicFrame({
		id: "avengers-gold",
		name: "Avengers Gold",
		description: "Crimson and burnished-gold theatrical poster backdrop with amber accents.",
		materialTag: "Crimson · Gold",
		accentHex: "#f59e0b",
		backdropSrc: "/images/frames/avengers-gold-backdrop.webp",
		thumbnailPosition: "bottom",
		fallbackColors: ["#1c0808", "#0b0908", "#221406"],
		dimAlpha: 0.12,
		topTagline: "EARTH'S MIGHTIEST  ·  SPECIAL EDITION",
		footerKicker: "WHATEVER IT TAKES",
		slotBorderColor: "rgba(251, 191, 36, 0.52)",
		titleFont: FONT_REGAL,
		titleColor: "#fef3c7",
		stampColor: "#fde68a",
		fallbackStamp: "ASSEMBLE · DEC 2026",
	}),
	createCinematicFrame({
		id: "vibranium-night",
		name: "Vibranium Night",
		description: "Nocturnal obsidian and royal-violet kinetic backdrop with silver hairlines.",
		materialTag: "Wakanda · Violet",
		accentHex: "#c084fc",
		backdropSrc: "/images/frames/vibranium-night-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#0c0914", "#06070a", "#170b26"],
		dimAlpha: 0.12,
		topTagline: "WAKANDA  ·  VIBRANIUM EDITION",
		footerKicker: "FOREVER IN THE SHADOWS",
		slotBorderColor: "rgba(192, 132, 252, 0.5)",
		titleFont: FONT_REGAL,
		stampColor: "#e9d5ff",
		fallbackStamp: "EARTH-616 · DEC 2026",
	}),
	createCinematicFrame({
		id: "sanctum-portal",
		name: "Sanctum Portal",
		description: "Molten-gold sling-ring spark arcs and mystic geometric twilight backdrop.",
		materialTag: "Mystic · Sparks",
		accentHex: "#f97316",
		backdropSrc: "/images/frames/sanctum-portal-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#1a0e05", "#090706", "#241104"],
		dimAlpha: 0.12,
		topTagline: "SANCTUM SANCTORUM  ·  MYSTIC ARTS",
		footerKicker: "OPEN YOUR EYE",
		slotBorderColor: "rgba(251, 146, 60, 0.52)",
		titleFont: FONT_REGAL,
		titleColor: "#fff7ed",
		stampColor: "#fed7aa",
		fallbackStamp: "MULTIVERSE · DEC 2026",
	}),
	createCinematicFrame({
		id: "quantum-cosmos",
		name: "Quantum Cosmos",
		description: "Luminous cyan and magenta cosmic nebula with subatomic energy rings.",
		materialTag: "Nebula · Cyan",
		accentHex: "#22d3ee",
		backdropSrc: "/images/frames/quantum-cosmos-backdrop.webp",
		thumbnailPosition: "bottom",
		fallbackColors: ["#06141f", "#070612", "#1c0824"],
		dimAlpha: 0.12,
		topTagline: "QUANTUM REALM  ·  DEEP COSMOS",
		footerKicker: "BEYOND TIME & SPACE",
		slotBorderColor: "rgba(56, 189, 248, 0.48)",
		titleFont: FONT_DISPLAY,
		titleColor: "#f0f9ff",
		stampColor: "#bae6fd",
		fallbackStamp: "TIMELINE 616 · DEC 2026",
	}),
	createCinematicFrame({
		id: "sentinel-ash",
		name: "Sentinel Ash",
		description: "Looming Sentinel silhouettes in heavy smoke with magenta scanner beams.",
		materialTag: "X-Men · Sentinels",
		accentHex: "#e879f9",
		backdropSrc: "/images/frames/sentinel-ash-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#140c18", "#070709", "#210c26"],
		topTagline: "X-MEN  ·  SENTINEL PROTOCOL",
		footerKicker: "MUTANT THREAT DETECTED",
		slotBorderColor: "rgba(232, 121, 249, 0.48)",
		titleFont: FONT_DISPLAY,
		stampColor: "#f5d0fe",
		fallbackStamp: "EARTH-10005 · DEC 2026",
	}),
	createCinematicFrame({
		id: "fantastic-horizon",
		name: "Fantastic Horizon",
		description: "Retro-futuristic cobalt-blue and silver cosmic plasma key-art atmosphere.",
		materialTag: "Fantastic · Cobalt",
		accentHex: "#38bdf8",
		backdropSrc: "/images/frames/fantastic-horizon-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#071830", "#050b16", "#0b2442"],
		topTagline: "FIRST FAMILY  ·  COSMIC HORIZON",
		footerKicker: "TOWARD THE UNKNOWN",
		slotBorderColor: "rgba(56, 189, 248, 0.52)",
		titleFont: FONT_DISPLAY,
		titleColor: "#f0f9ff",
		stampColor: "#bae6fd",
		fallbackStamp: "EARTH-828 · DEC 2026",
	}),
	createCinematicFrame({
		id: "optic-visor",
		name: "Optic Visor",
		description: "Ruby-quartz crimson laser beams and heat sparks slashing nocturnal smoke.",
		materialTag: "Cyclops · Ruby",
		accentHex: "#ef4444",
		backdropSrc: "/images/frames/optic-visor-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#1c080b", "#08070a", "#2b090c"],
		topTagline: "CYCLOPS  ·  RUBY-QUARTZ BEAM",
		footerKicker: "TO ME, MY X-MEN",
		slotBorderColor: "rgba(248, 113, 113, 0.52)",
		titleFont: FONT_DISPLAY,
		stampColor: "#fecaca",
		fallbackStamp: "OPTIC BLAST · DEC 2026",
	}),
	createCinematicFrame({
		id: "mjolnir-storm",
		name: "Mjolnir Storm",
		description: "Asgardian thunderclouds with crackling electric-cyan and white lightning.",
		materialTag: "Thor · Thunder",
		accentHex: "#38bdf8",
		backdropSrc: "/images/frames/mjolnir-storm-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#071626", "#06090f", "#0b2238"],
		topTagline: "ASGARD  ·  GOD OF THUNDER",
		footerKicker: "BRING ME DOOM",
		slotBorderColor: "rgba(125, 211, 252, 0.52)",
		titleFont: FONT_REGAL,
		titleColor: "#f0f9ff",
		stampColor: "#bae6fd",
		fallbackStamp: "STORM CALL · DEC 2026",
	}),
	createCinematicFrame({
		id: "ten-rings-aura",
		name: "Ten Rings Aura",
		description: "Orbiting mystic rings with molten-gold and azure-cyan energy trails.",
		materialTag: "Shang-Chi · Rings",
		accentHex: "#f59e0b",
		backdropSrc: "/images/frames/ten-rings-backdrop.webp",
		thumbnailPosition: "bottom",
		fallbackColors: ["#171006", "#060912", "#071a2b"],
		dimAlpha: 0.12,
		topTagline: "TA LO  ·  LEGEND OF THE TEN RINGS",
		footerKicker: "POWER BEYOND WORLDS",
		slotBorderColor: "rgba(251, 191, 36, 0.54)",
		titleFont: FONT_REGAL,
		titleColor: "#fefce8",
		stampColor: "#fde68a",
		fallbackStamp: "TEN RINGS · DEC 2026",
	}),
	createCinematicFrame({
		id: "thunderbolts-noir",
		name: "Thunderbolts Noir",
		description: "Tactical gunmetal smoke with stark tungsten-amber and silver spotlights.",
		materialTag: "Thunderbolts · Noir",
		accentHex: "#fbbf24",
		backdropSrc: "/images/frames/thunderbolts-noir-backdrop.webp",
		thumbnailPosition: "top",
		fallbackColors: ["#141416", "#070709", "#1c150a"],
		topTagline: "NEW AVENGERS  ·  COVERT OPS",
		footerKicker: "CAREFUL WHO YOU ASSEMBLE",
		slotBorderColor: "rgba(228, 228, 231, 0.42)",
		titleFont: FONT_DISPLAY,
		stampColor: "#fde68a",
		fallbackStamp: "CLASSIFIED · DEC 2026",
	}),
	createCinematicFrame({
		id: "star-spangled-steel",
		name: "Star-Spangled Steel",
		description: "Brushed vibranium-steel armor plates lit with crimson, cobalt, and hot embers.",
		materialTag: "Vibranium · Steel",
		accentHex: "#60a5fa",
		backdropSrc: "/images/frames/star-steel-backdrop.webp",
		thumbnailPosition: "bottom",
		fallbackColors: ["#140a0e", "#070a0f", "#0a1526"],
		dimAlpha: 0.1,
		topTagline: "FIRST AVENGER  ·  VIBRANIUM EDITION",
		footerKicker: "I CAN DO THIS ALL DAY",
		slotBorderColor: "rgba(147, 197, 253, 0.5)",
		titleFont: FONT_DISPLAY,
		titleColor: "#f8fafc",
		stampColor: "#bfdbfe",
		fallbackStamp: "SHIELD PROTOCOL · DEC 2026",
	}),
];
