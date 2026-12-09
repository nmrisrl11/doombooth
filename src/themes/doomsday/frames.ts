import { computeCoverCrop } from "@/lib/layouts";
import type { FrameDefinition, FrameDrawContext, Rect } from "@/themes/types";

const FONT_DISPLAY = '"Oswald Variable", "Oswald", sans-serif';
const FONT_REGAL = '"Cinzel Variable", "Cinzel", serif';
const FONT_MONO = '"JetBrains Mono Variable", "JetBrains Mono", monospace';

function traceRoundedRect(
	ctx: CanvasRenderingContext2D,
	rect: Rect,
	radiusOverride?: number,
): void {
	const rawR = radiusOverride !== undefined ? radiusOverride : (rect.radius ?? 0);
	const r = Math.min(rawR, rect.width / 2, rect.height / 2);
	ctx.beginPath();
	if (r <= 0) {
		ctx.rect(rect.x, rect.y, rect.width, rect.height);
		return;
	}
	ctx.moveTo(rect.x + r, rect.y);
	ctx.lineTo(rect.x + rect.width - r, rect.y);
	ctx.quadraticCurveTo(rect.x + rect.width, rect.y, rect.x + rect.width, rect.y + r);
	ctx.lineTo(rect.x + rect.width, rect.y + rect.height - r);
	ctx.quadraticCurveTo(
		rect.x + rect.width,
		rect.y + rect.height,
		rect.x + rect.width - r,
		rect.y + rect.height,
	);
	ctx.lineTo(rect.x + r, rect.y + rect.height);
	ctx.quadraticCurveTo(rect.x, rect.y + rect.height, rect.x, rect.y + rect.height - r);
	ctx.lineTo(rect.x, rect.y + r);
	ctx.quadraticCurveTo(rect.x, rect.y, rect.x + r, rect.y);
	ctx.closePath();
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
	const { ctx, layout, stampText, watermark } = context;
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

	// 4. High-contrast footer typography with subtle dark shadow
	const titleSize = isStrip ? 30 : Math.round(footerRect.height * 0.27);
	const stampSize = isStrip ? 12 : Math.max(14, Math.round(footerRect.height * 0.12));
	const effectiveStamp = (stampText || options.fallbackStamp).toUpperCase();

	ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
	ctx.shadowBlur = 10;
	ctx.shadowOffsetY = 2;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";

	if (options.footerKicker && footerRect.height >= 150) {
		ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
		ctx.font = `600 ${isStrip ? 10 : 12}px ${FONT_MONO}`;
		ctx.fillText(options.footerKicker, cx, footerRect.y + footerRect.height * 0.16);
	}

	ctx.fillStyle = options.titleColor;
	ctx.font = `800 ${titleSize}px ${options.titleFont}`;
	const titleY =
		options.footerKicker && footerRect.height >= 150
			? footerRect.y + footerRect.height * 0.46
			: footerRect.y + footerRect.height * 0.38;
	ctx.fillText(watermark, cx, titleY);

	const barY =
		options.footerKicker && footerRect.height >= 150
			? footerRect.y + footerRect.height * 0.65
			: footerRect.y + footerRect.height * 0.6;
	ctx.fillStyle = options.accentColor;
	ctx.fillRect(cx - 34, barY, 68, 2.5);

	ctx.fillStyle = options.stampColor;
	ctx.font = `600 ${stampSize}px ${FONT_MONO}`;
	ctx.fillText(effectiveStamp, cx, footerRect.y + footerRect.height * 0.82);
	ctx.restore();
}

function createCinematicFrame(config: {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	readonly accentHex: string;
	readonly previewBg: string;
	readonly backdropSrc: string;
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
		accentHex: config.accentHex,
		previewBg: config.previewBg,
		backdropSrc: config.backdropSrc,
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
	const { ctx, layout, stampText, watermark } = context;
	const isStrip = layout.id === "strip-4";
	const { footerRect } = layout;
	const cx = footerRect.x + footerRect.width / 2;

	ctx.save();
	ctx.strokeStyle = "#090b0a";
	ctx.lineWidth = isStrip ? 4 : 5;
	for (const slot of layout.slots) {
		ctx.strokeRect(slot.x, slot.y, slot.width, slot.height);
	}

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
	const titleSize = isStrip ? 30 : Math.round(barH * 0.34);
	ctx.fillStyle = "#f8fafc";
	ctx.font = `800 ${titleSize}px ${FONT_DISPLAY}`;
	ctx.fillText(watermark, cx, stampText ? barY + barH * 0.36 : barY + barH * 0.52);

	if (stampText) {
		const label = stampText.toUpperCase();
		const pillW = Math.min(barW - 44, Math.max(200, label.length * (isStrip ? 11 : 13) + 32));
		const pillH = isStrip ? 26 : 32;
		const px = cx - pillW / 2;
		const py = barY + barH * 0.62;
		ctx.fillStyle = "#facc15";
		ctx.fillRect(px, py, pillW, pillH);
		ctx.strokeStyle = "#090b0a";
		ctx.lineWidth = 2.5;
		ctx.strokeRect(px, py, pillW, pillH);

		ctx.fillStyle = "#090b0a";
		ctx.font = `700 ${isStrip ? 12 : 14}px ${FONT_MONO}`;
		ctx.fillText(label, cx, py + pillH / 2 + 1);
	}
	ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* 16 Curated Avengers: Doomsday Theatrical, Comic & Character Power Frames   */
/* -------------------------------------------------------------------------- */

export const DOOMSDAY_FRAMES: readonly FrameDefinition[] = [
	createCinematicFrame({
		id: "imax-poster",
		name: "IMAX Theatrical",
		description: "Blockbuster key-art smoke backdrop with clean theatrical billing block.",
		accentHex: "#4ade80",
		previewBg: "linear-gradient(180deg, #050807 0%, #0f291a 55%, #040706 100%)",
		backdropSrc: "/images/frames/imax-backdrop.webp",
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
		accentHex: "#22c55e",
		previewBg: "linear-gradient(160deg, #052e16 0%, #070a09 55%, #15803d 100%)",
		backdropSrc: "/images/frames/doom-sovereign-backdrop.webp",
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
		accentHex: "#22c55e",
		previewBg: "linear-gradient(160deg, #0b3b1e 0%, #060e0a 100%)",
		backdropSrc: "/images/frames/citadel-backdrop.webp",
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
		accentHex: "#a855f7",
		previewBg: "linear-gradient(135deg, #16a34a 0%, #070a09 48%, #7e22ce 100%)",
		backdropSrc: "/images/frames/incursion-backdrop.webp",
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
		accentHex: "#facc15",
		previewBg: "linear-gradient(160deg, #1e293b 0%, #dc2626 55%, #facc15 100%)",
		backdropSrc: "/images/frames/comic-splash-backdrop.webp",
		slotRadiusOverride: 0,
		drawBackground: drawComicSplashBackground,
		drawOverlay: drawComicSplashOverlay,
	},
	createCinematicFrame({
		id: "avengers-gold",
		name: "Avengers Gold",
		description: "Crimson and burnished-gold theatrical poster backdrop with amber accents.",
		accentHex: "#f59e0b",
		previewBg: "linear-gradient(160deg, #450a0a 0%, #1c1006 55%, #78350f 100%)",
		backdropSrc: "/images/frames/avengers-gold-backdrop.webp",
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
		accentHex: "#c084fc",
		previewBg: "linear-gradient(160deg, #1e1b4b 0%, #07080d 55%, #4c1d95 100%)",
		backdropSrc: "/images/frames/vibranium-night-backdrop.webp",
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
		accentHex: "#f97316",
		previewBg: "linear-gradient(160deg, #431407 0%, #0c0705 55%, #c2410c 100%)",
		backdropSrc: "/images/frames/sanctum-portal-backdrop.webp",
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
		accentHex: "#22d3ee",
		previewBg: "linear-gradient(160deg, #083344 0%, #070612 55%, #701a75 100%)",
		backdropSrc: "/images/frames/quantum-cosmos-backdrop.webp",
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
		accentHex: "#e879f9",
		previewBg: "linear-gradient(160deg, #1f1024 0%, #09080b 55%, #581c87 100%)",
		backdropSrc: "/images/frames/sentinel-ash-backdrop.webp",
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
		accentHex: "#38bdf8",
		previewBg: "linear-gradient(160deg, #0c2340 0%, #07101f 55%, #0284c7 100%)",
		backdropSrc: "/images/frames/fantastic-horizon-backdrop.webp",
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
		accentHex: "#ef4444",
		previewBg: "linear-gradient(160deg, #450a0a 0%, #0a080c 55%, #b91c1c 100%)",
		backdropSrc: "/images/frames/optic-visor-backdrop.webp",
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
		accentHex: "#38bdf8",
		previewBg: "linear-gradient(160deg, #082f49 0%, #070b12 55%, #0ea5e9 100%)",
		backdropSrc: "/images/frames/mjolnir-storm-backdrop.webp",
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
		accentHex: "#f59e0b",
		previewBg: "linear-gradient(160deg, #451a03 0%, #070a14 55%, #0284c7 100%)",
		backdropSrc: "/images/frames/ten-rings-backdrop.webp",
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
		accentHex: "#fbbf24",
		previewBg: "linear-gradient(160deg, #27272a 0%, #09090b 55%, #78350f 100%)",
		backdropSrc: "/images/frames/thunderbolts-noir-backdrop.webp",
		fallbackColors: ["#141416", "#070709", "#1c150a"],
		topTagline: "NEW AVENGERS  ·  COVERT OPS",
		footerKicker: "CAREFUL WHO YOU ASSEMBLE",
		slotBorderColor: "rgba(228, 228, 231, 0.42)",
		titleFont: FONT_DISPLAY,
		stampColor: "#fde68a",
		fallbackStamp: "CLASSIFIED · DEC 2026",
	}),
];
