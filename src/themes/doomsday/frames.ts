import type { FrameDefinition, FrameDrawContext, Rect } from "@/themes/types";

const FONT_DISPLAY = '"Oswald Variable", "Oswald", sans-serif';
const FONT_REGAL = '"Cinzel Variable", "Cinzel", serif';
const FONT_MONO = '"JetBrains Mono Variable", "JetBrains Mono", monospace';

function traceRoundedRect(ctx: CanvasRenderingContext2D, rect: Rect): void {
	const r = Math.min(rect.radius ?? 0, rect.width / 2, rect.height / 2);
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

function drawCornerTicks(
	ctx: CanvasRenderingContext2D,
	rect: Rect,
	tickLen: number,
	color: string,
	lineWidth: number,
	inset = 0,
): void {
	const x0 = rect.x + inset;
	const y0 = rect.y + inset;
	const x1 = rect.x + rect.width - inset;
	const y1 = rect.y + rect.height - inset;

	ctx.save();
	ctx.strokeStyle = color;
	ctx.lineWidth = lineWidth;
	ctx.lineCap = "square";
	ctx.beginPath();
	// Top-left
	ctx.moveTo(x0, y0 + tickLen);
	ctx.lineTo(x0, y0);
	ctx.lineTo(x0 + tickLen, y0);
	// Top-right
	ctx.moveTo(x1 - tickLen, y0);
	ctx.lineTo(x1, y0);
	ctx.lineTo(x1, y0 + tickLen);
	// Bottom-left
	ctx.moveTo(x0, y1 - tickLen);
	ctx.lineTo(x0, y1);
	ctx.lineTo(x0 + tickLen, y1);
	// Bottom-right
	ctx.moveTo(x1 - tickLen, y1);
	ctx.lineTo(x1, y1);
	ctx.lineTo(x1, y1 - tickLen);
	ctx.stroke();
	ctx.restore();
}

function drawCenteredFooter(
	context: FrameDrawContext,
	options: {
		titleFont: string;
		titleColor: string;
		stampColor: string;
		ruleColor: string;
		accentHex?: string;
	},
): void {
	const { ctx, layout, stampText, watermark } = context;
	const { footerRect } = layout;
	const cx = footerRect.x + footerRect.width / 2;
	const isStrip = layout.id === "strip-4";
	const titleSize = isStrip ? 30 : Math.round(footerRect.height * 0.27);
	const stampSize = isStrip ? 14 : Math.max(16, Math.round(footerRect.height * 0.13));

	ctx.save();
	// Hairline divider rule above footer text
	const ruleWidth = Math.min(footerRect.width * 0.72, 420);
	ctx.strokeStyle = options.ruleColor;
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(cx - ruleWidth / 2, footerRect.y + 12);
	ctx.lineTo(cx + ruleWidth / 2, footerRect.y + 12);
	ctx.stroke();

	if (options.accentHex) {
		ctx.fillStyle = options.accentHex;
		ctx.fillRect(cx - 28, footerRect.y + 10, 56, 4);
	}

	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = options.titleColor;
	ctx.font = `800 ${titleSize}px ${options.titleFont}`;
	const titleY = stampText
		? footerRect.y + footerRect.height * 0.47
		: footerRect.y + footerRect.height * 0.56;
	ctx.fillText(watermark, cx, titleY);

	if (stampText) {
		ctx.fillStyle = options.stampColor;
		ctx.font = `500 ${stampSize}px ${FONT_MONO}`;
		ctx.fillText(stampText.toUpperCase(), cx, footerRect.y + footerRect.height * 0.78);
	}
	ctx.restore();
}

function drawObsidianArmorBackground(context: FrameDrawContext): void {
	const { ctx, layout } = context;
	const grad = ctx.createLinearGradient(0, 0, 0, layout.height);
	grad.addColorStop(0, "#0b100e");
	grad.addColorStop(0.5, "#070a09");
	grad.addColorStop(1, "#0d1311");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, layout.width, layout.height);

	// Subtle brushed metal horizontal grain
	ctx.save();
	ctx.fillStyle = "rgba(203, 213, 225, 0.025)";
	for (let y = 0; y < layout.height; y += 6) {
		ctx.fillRect(0, y, layout.width, 1);
	}
	ctx.restore();
}

function drawObsidianArmorOverlay(context: FrameDrawContext): void {
	const { ctx, layout, palette } = context;
	ctx.save();
	// Outer metallic hairline border
	ctx.strokeStyle = "rgba(203, 213, 225, 0.24)";
	ctx.lineWidth = 2;
	ctx.strokeRect(14, 14, layout.width - 28, layout.height - 28);

	// Slot borders + corner rivets
	for (const slot of layout.slots) {
		traceRoundedRect(ctx, slot);
		ctx.strokeStyle = "rgba(203, 213, 225, 0.42)";
		ctx.lineWidth = 2;
		ctx.stroke();
	}

	// Four corner armor rivets
	ctx.fillStyle = palette.accentSilver;
	const rivetOffset = 24;
	const rivetPoints: readonly [number, number][] = [
		[rivetOffset, rivetOffset],
		[layout.width - rivetOffset, rivetOffset],
		[rivetOffset, layout.height - rivetOffset],
		[layout.width - rivetOffset, layout.height - rivetOffset],
	];
	for (const [rx, ry] of rivetPoints) {
		ctx.beginPath();
		ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();

	drawCenteredFooter(context, {
		titleFont: FONT_DISPLAY,
		titleColor: palette.foreground,
		stampColor: palette.accentSilver,
		ruleColor: "rgba(203, 213, 225, 0.22)",
		accentHex: palette.primary,
	});
}

function drawLatverianEmeraldBackground(context: FrameDrawContext): void {
	const { ctx, layout } = context;
	ctx.fillStyle = "#060e0a";
	ctx.fillRect(0, 0, layout.width, layout.height);

	const glow = ctx.createRadialGradient(
		layout.width * 0.5,
		layout.height * 0.18,
		20,
		layout.width * 0.5,
		layout.height * 0.4,
		layout.width * 0.95,
	);
	glow.addColorStop(0, "rgba(22, 163, 74, 0.28)");
	glow.addColorStop(0.55, "rgba(13, 56, 30, 0.14)");
	glow.addColorStop(1, "rgba(6, 14, 10, 0)");
	ctx.fillStyle = glow;
	ctx.fillRect(0, 0, layout.width, layout.height);
}

function drawLatverianEmeraldOverlay(context: FrameDrawContext): void {
	const { ctx, layout, palette } = context;
	ctx.save();
	// Double emerald/silver perimeter border
	ctx.strokeStyle = "rgba(34, 197, 94, 0.5)";
	ctx.lineWidth = 2.5;
	ctx.strokeRect(14, 14, layout.width - 28, layout.height - 28);

	ctx.strokeStyle = "rgba(203, 213, 225, 0.16)";
	ctx.lineWidth = 1;
	ctx.strokeRect(22, 22, layout.width - 44, layout.height - 44);

	for (const slot of layout.slots) {
		traceRoundedRect(ctx, slot);
		ctx.strokeStyle = "rgba(74, 222, 128, 0.52)";
		ctx.lineWidth = 2.5;
		ctx.stroke();
	}
	ctx.restore();

	drawCenteredFooter(context, {
		titleFont: FONT_REGAL,
		titleColor: "#f0fdf4",
		stampColor: palette.accentGlow,
		ruleColor: "rgba(74, 222, 128, 0.32)",
		accentHex: palette.accentGlow,
	});
}

function drawDoomsdayPosterBackground(context: FrameDrawContext): void {
	const { ctx, layout } = context;
	const bg = ctx.createLinearGradient(0, 0, 0, layout.height);
	bg.addColorStop(0, "#050807");
	bg.addColorStop(0.65, "#09130e");
	bg.addColorStop(1, "#040706");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, layout.width, layout.height);
}

function drawDoomsdayPosterOverlay(context: FrameDrawContext): void {
	const { ctx, layout, stampText, watermark, palette } = context;
	const { footerRect } = layout;
	const cx = layout.width / 2;

	ctx.save();
	// Metallic poster frame
	ctx.strokeStyle = "rgba(203, 213, 225, 0.35)";
	ctx.lineWidth = 2;
	ctx.strokeRect(18, 18, layout.width - 36, layout.height - 36);

	for (const slot of layout.slots) {
		traceRoundedRect(ctx, slot);
		ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
		ctx.lineWidth = 2;
		ctx.stroke();
	}

	// Top theatrical billing header on Story 9:16
	if (layout.id === "story-9-16") {
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = palette.accentSilver;
		ctx.font = `500 18px ${FONT_MONO}`;
		ctx.fillText("INCURSION PROTOCOL // EARTH-616", cx, 96);

		ctx.fillStyle = palette.primary;
		ctx.fillRect(cx - 48, 124, 96, 3);
	}

	// Bottom movie-poster billing block
	const isStrip = layout.id === "strip-4";
	const titleSize = isStrip ? 28 : Math.round(footerRect.height * 0.31);
	const subSize = isStrip ? 12 : Math.max(14, Math.round(footerRect.height * 0.11));

	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = palette.accentGlow;
	ctx.font = `500 ${subSize}px ${FONT_MONO}`;
	ctx.fillText("STEP INTO THE INCURSION", cx, footerRect.y + footerRect.height * 0.22);

	ctx.fillStyle = palette.foreground;
	ctx.font = `700 ${titleSize}px ${FONT_REGAL}`;
	ctx.fillText(watermark, cx, footerRect.y + footerRect.height * 0.54);

	if (stampText) {
		ctx.fillStyle = palette.accentSilver;
		ctx.font = `500 ${subSize}px ${FONT_MONO}`;
		ctx.fillText(stampText.toUpperCase(), cx, footerRect.y + footerRect.height * 0.84);
	}
	ctx.restore();
}

function drawIncursionHudBackground(context: FrameDrawContext): void {
	const { ctx, layout } = context;
	ctx.fillStyle = "#060908";
	ctx.fillRect(0, 0, layout.width, layout.height);

	// Faint tactical grid
	ctx.save();
	ctx.strokeStyle = "rgba(74, 222, 128, 0.05)";
	ctx.lineWidth = 1;
	const gridSize = 48;
	ctx.beginPath();
	for (let x = gridSize; x < layout.width; x += gridSize) {
		ctx.moveTo(x, 0);
		ctx.lineTo(x, layout.height);
	}
	for (let y = gridSize; y < layout.height; y += gridSize) {
		ctx.moveTo(0, y);
		ctx.lineTo(layout.width, y);
	}
	ctx.stroke();
	ctx.restore();
}

function drawIncursionHudOverlay(context: FrameDrawContext): void {
	const { ctx, layout, stampText, watermark, palette } = context;
	const tickLen = layout.id === "strip-4" ? 18 : 26;

	ctx.save();
	for (let i = 0; i < layout.slots.length; i++) {
		const slot = layout.slots[i];
		traceRoundedRect(ctx, slot);
		ctx.strokeStyle = "rgba(203, 213, 225, 0.22)";
		ctx.lineWidth = 1.5;
		ctx.stroke();

		drawCornerTicks(ctx, slot, tickLen, palette.accentGlow, 3, -2);

		// Frame index HUD tag inside top-left of each slot
		const badgeText = `CAM 0${i + 1}/0${layout.slots.length}`;
		ctx.font = `500 ${layout.id === "strip-4" ? 12 : 16}px ${FONT_MONO}`;
		const textWidth = ctx.measureText(badgeText).width;
		const badgeX = slot.x + 14;
		const badgeY = slot.y + 14;
		ctx.fillStyle = "rgba(7, 10, 9, 0.72)";
		ctx.fillRect(badgeX, badgeY, textWidth + 18, 24);
		ctx.fillStyle = palette.accentGlow;
		ctx.textAlign = "left";
		ctx.textBaseline = "middle";
		ctx.fillText(badgeText, badgeX + 9, badgeY + 12);
	}

	// Top telemetry bar on Story 9:16
	if (layout.id === "story-9-16") {
		ctx.fillStyle = palette.danger;
		ctx.beginPath();
		ctx.arc(70, 94, 6, 0, Math.PI * 2);
		ctx.fill();

		ctx.fillStyle = palette.foreground;
		ctx.font = `500 18px ${FONT_MONO}`;
		ctx.textAlign = "left";
		ctx.textBaseline = "middle";
		ctx.fillText("REC · INCURSION DETECTED", 88, 94);

		ctx.fillStyle = palette.accentSilver;
		ctx.textAlign = "right";
		ctx.fillText("EARTH-616", layout.width - 54, 94);
	}

	// HUD Footer bar
	const { footerRect } = layout;
	const isStrip = layout.id === "strip-4";
	ctx.strokeStyle = "rgba(74, 222, 128, 0.35)";
	ctx.lineWidth = 1.5;
	ctx.strokeRect(footerRect.x, footerRect.y + 10, footerRect.width, footerRect.height - 20);

	ctx.fillStyle = palette.danger;
	ctx.beginPath();
	ctx.arc(footerRect.x + 22, footerRect.y + footerRect.height * 0.42, 5, 0, Math.PI * 2);
	ctx.fill();

	ctx.fillStyle = palette.foreground;
	ctx.font = `700 ${isStrip ? 22 : 30}px ${FONT_DISPLAY}`;
	ctx.textAlign = "left";
	ctx.textBaseline = "middle";
	ctx.fillText(watermark, footerRect.x + 38, footerRect.y + footerRect.height * 0.42);

	ctx.fillStyle = palette.accentGlow;
	ctx.font = `500 ${isStrip ? 12 : 16}px ${FONT_MONO}`;
	ctx.fillText(
		(stampText || "TIMELINE // EARTH-616").toUpperCase(),
		footerRect.x + 38,
		footerRect.y + footerRect.height * 0.72,
	);
	ctx.restore();
}

function drawFracturedMultiverseBackground(context: FrameDrawContext): void {
	const { ctx, layout } = context;
	ctx.fillStyle = "#070a09";
	ctx.fillRect(0, 0, layout.width, layout.height);

	// Diagonal emerald shard wash
	const diag = ctx.createLinearGradient(0, 0, layout.width, layout.height);
	diag.addColorStop(0, "rgba(22, 163, 74, 0.24)");
	diag.addColorStop(0.42, "rgba(7, 10, 9, 0)");
	diag.addColorStop(0.68, "rgba(7, 10, 9, 0)");
	diag.addColorStop(1, "rgba(74, 222, 128, 0.2)");
	ctx.fillStyle = diag;
	ctx.fillRect(0, 0, layout.width, layout.height);

	// Perimeter fracture geometry lines (drawn behind photo slots)
	ctx.save();
	ctx.strokeStyle = "rgba(74, 222, 128, 0.28)";
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(0, layout.height * 0.08);
	ctx.lineTo(layout.width * 0.22, 0);
	ctx.moveTo(layout.width, layout.height * 0.14);
	ctx.lineTo(layout.width * 0.76, 0);
	ctx.moveTo(0, layout.height * 0.88);
	ctx.lineTo(layout.width * 0.28, layout.height);
	ctx.moveTo(layout.width, layout.height * 0.84);
	ctx.lineTo(layout.width * 0.72, layout.height);
	ctx.stroke();
	ctx.restore();
}

function drawFracturedMultiverseOverlay(context: FrameDrawContext): void {
	const { ctx, layout, palette } = context;
	ctx.save();
	// Chamfered outer frame border
	const m = 14;
	const c = 26;
	ctx.strokeStyle = palette.accentGlow;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(m + c, m);
	ctx.lineTo(layout.width - m - c, m);
	ctx.lineTo(layout.width - m, m + c);
	ctx.lineTo(layout.width - m, layout.height - m - c);
	ctx.lineTo(layout.width - m - c, layout.height - m);
	ctx.lineTo(m + c, layout.height - m);
	ctx.lineTo(m, layout.height - m - c);
	ctx.lineTo(m, m + c);
	ctx.closePath();
	ctx.stroke();

	for (const slot of layout.slots) {
		traceRoundedRect(ctx, slot);
		ctx.strokeStyle = "rgba(203, 213, 225, 0.36)";
		ctx.lineWidth = 2;
		ctx.stroke();
		drawCornerTicks(ctx, slot, 14, palette.accentGlow, 2.5, 4);
	}
	ctx.restore();

	drawCenteredFooter(context, {
		titleFont: FONT_DISPLAY,
		titleColor: palette.foreground,
		stampColor: palette.accentGlow,
		ruleColor: "rgba(74, 222, 128, 0.28)",
		accentHex: palette.accentSilver,
	});
}

export const DOOMSDAY_FRAMES: readonly FrameDefinition[] = [
	{
		id: "obsidian-armor",
		name: "Obsidian Armor",
		description: "Matte obsidian backing with forged silver hairlines and corner rivets.",
		accentHex: "#cbd5e1",
		previewBg: "linear-gradient(160deg, #1b2421 0%, #070a09 100%)",
		drawBackground: drawObsidianArmorBackground,
		drawOverlay: drawObsidianArmorOverlay,
	},
	{
		id: "latverian-emerald",
		name: "Latverian Emerald",
		description: "Deep emerald glow with double-rule jade borders and chiseled serif title.",
		accentHex: "#22c55e",
		previewBg: "linear-gradient(160deg, #0b3b1e 0%, #060e0a 100%)",
		drawBackground: drawLatverianEmeraldBackground,
		drawOverlay: drawLatverianEmeraldOverlay,
	},
	{
		id: "doomsday-poster",
		name: "Doomsday Poster",
		description: "Theatrical billing-block layout with cinematic header and DEC 2026 lockup.",
		accentHex: "#4ade80",
		previewBg: "linear-gradient(180deg, #050807 0%, #0f291a 55%, #040706 100%)",
		drawBackground: drawDoomsdayPosterBackground,
		drawOverlay: drawDoomsdayPosterOverlay,
	},
	{
		id: "incursion-hud",
		name: "Incursion HUD",
		description: "Tactical viewfinder brackets, camera frame counters, and EARTH-616 telemetry.",
		accentHex: "#ef4444",
		previewBg: "linear-gradient(135deg, #0a1410 0%, #060908 65%, #163022 100%)",
		drawBackground: drawIncursionHudBackground,
		drawOverlay: drawIncursionHudOverlay,
	},
	{
		id: "fractured-multiverse",
		name: "Fractured Multiverse",
		description: "Chamfered emerald perimeter with multidimensional shatter lines.",
		accentHex: "#4ade80",
		previewBg: "linear-gradient(135deg, #16a34a 0%, #070a09 48%, #22c55e 100%)",
		drawBackground: drawFracturedMultiverseBackground,
		drawOverlay: drawFracturedMultiverseOverlay,
	},
];
