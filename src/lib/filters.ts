import type { FilterDefinition, Rect } from "@/themes/types";

function drawRadialVignette(
	ctx: CanvasRenderingContext2D,
	rect: Rect,
	innerStop: number,
	outerAlpha: number,
	tint = "7, 10, 9",
): void {
	const cx = rect.x + rect.width / 2;
	const cy = rect.y + rect.height / 2;
	const radius = Math.hypot(rect.width, rect.height) * 0.56;
	const gradient = ctx.createRadialGradient(cx, cy, radius * innerStop, cx, cy, radius);
	gradient.addColorStop(0, `rgba(${tint}, 0)`);
	gradient.addColorStop(1, `rgba(${tint}, ${outerAlpha})`);
	ctx.fillStyle = gradient;
	ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
}

interface GradientVignetteConfig {
	readonly blendMode: GlobalCompositeOperation;
	readonly diagonal?: boolean;
	readonly stops: readonly (readonly [number, string])[];
	readonly vignette: readonly [innerStop: number, outerAlpha: number, tint: string];
}

function createGradientVignetteFilter(
	config: GradientVignetteConfig,
): (ctx: CanvasRenderingContext2D, rect: Rect) => void {
	return (ctx, rect) => {
		ctx.save();
		ctx.globalCompositeOperation = config.blendMode;
		const gradient = ctx.createLinearGradient(
			rect.x,
			rect.y,
			config.diagonal ? rect.x + rect.width : rect.x,
			rect.y + rect.height,
		);
		for (const [offset, color] of config.stops) {
			gradient.addColorStop(offset, color);
		}
		ctx.fillStyle = gradient;
		ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

		ctx.globalCompositeOperation = "source-over";
		drawRadialVignette(ctx, rect, config.vignette[0], config.vignette[1], config.vignette[2]);
		ctx.restore();
	};
}

const applyLatverianEmerald = createGradientVignetteFilter({
	blendMode: "soft-light",
	stops: [
		[0, "rgba(34, 197, 94, 0.24)"],
		[0.55, "rgba(22, 163, 74, 0.14)"],
		[1, "rgba(7, 26, 16, 0.42)"],
	],
	vignette: [0.42, 0.42, "4, 14, 9"],
});

const applyBrushedChrome = createGradientVignetteFilter({
	blendMode: "soft-light",
	diagonal: true,
	stops: [
		[0, "rgba(203, 213, 225, 0.22)"],
		[0.5, "rgba(148, 163, 184, 0.08)"],
		[1, "rgba(22, 163, 74, 0.14)"],
	],
	vignette: [0.48, 0.34, "7, 10, 9"],
});

function applyIncursionGlitch(ctx: CanvasRenderingContext2D, rect: Rect): void {
	const x = Math.max(0, Math.floor(rect.x));
	const y = Math.max(0, Math.floor(rect.y));
	const width = Math.max(1, Math.floor(rect.width));
	const height = Math.max(1, Math.floor(rect.height));

	try {
		const imageData = ctx.getImageData(x, y, width, height);
		const src = imageData.data;
		const copy = new Uint8ClampedArray(src);
		const shift = Math.max(2, Math.round(width * 0.007));

		for (let row = 0; row < height; row++) {
			const rowOffset = row * width * 4;
			for (let col = 0; col < width; col++) {
				const idx = rowOffset + col * 4;
				const redCol = Math.max(0, col - shift);
				const blueCol = Math.min(width - 1, col + shift);
				src[idx] = copy[rowOffset + redCol * 4];
				src[idx + 2] = copy[rowOffset + blueCol * 4 + 2];
			}
		}

		ctx.putImageData(imageData, x, y);
	} catch {
		// Fallback gracefully if canvas is tainted in an unexpected environment.
	}

	// Crisp subtle emerald scanlines + edge vignette
	ctx.save();
	ctx.fillStyle = "rgba(74, 222, 128, 0.065)";
	const step = Math.max(4, Math.round(height / 140));
	for (let lineY = y; lineY < y + height; lineY += step) {
		ctx.fillRect(x, lineY, width, 1);
	}
	drawRadialVignette(ctx, rect, 0.44, 0.36, "5, 12, 9");
	ctx.restore();
}

const applyImaxNoir = createGradientVignetteFilter({
	blendMode: "multiply",
	stops: [
		[0, "rgba(240, 244, 248, 0.96)"],
		[1, "rgba(205, 214, 210, 0.88)"],
	],
	vignette: [0.36, 0.52, "5, 7, 6"],
});

function applyHalftoneInk(ctx: CanvasRenderingContext2D, rect: Rect): void {
	ctx.save();
	// Crisp Ben-Day comic halftone dot screen
	const step = Math.max(8, Math.round(rect.width / 64));
	const dotR = Math.max(1.1, step * 0.16);
	ctx.fillStyle = "rgba(7, 10, 9, 0.16)";
	for (let row = 0, py = rect.y; py < rect.y + rect.height; row++, py += step) {
		const offset = row % 2 === 0 ? 0 : step / 2;
		for (let px = rect.x + offset; px < rect.x + rect.width; px += step) {
			ctx.beginPath();
			ctx.arc(px, py, dotR, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	drawRadialVignette(ctx, rect, 0.46, 0.32, "10, 12, 14");
	ctx.restore();
}

const applyQuantumRealm = createGradientVignetteFilter({
	blendMode: "soft-light",
	diagonal: true,
	stops: [
		[0, "rgba(34, 211, 238, 0.28)"],
		[0.5, "rgba(99, 102, 241, 0.16)"],
		[1, "rgba(217, 70, 239, 0.32)"],
	],
	vignette: [0.38, 0.44, "14, 6, 26"],
});

const applyAsgardGold = createGradientVignetteFilter({
	blendMode: "soft-light",
	stops: [
		[0, "rgba(251, 191, 36, 0.28)"],
		[0.55, "rgba(217, 119, 6, 0.14)"],
		[1, "rgba(69, 26, 3, 0.38)"],
	],
	vignette: [0.42, 0.4, "24, 14, 4"],
});

const applyCrimsonHex = createGradientVignetteFilter({
	blendMode: "soft-light",
	diagonal: true,
	stops: [
		[0, "rgba(239, 68, 68, 0.30)"],
		[0.55, "rgba(153, 27, 27, 0.18)"],
		[1, "rgba(46, 16, 101, 0.38)"],
	],
	vignette: [0.36, 0.48, "24, 5, 10"],
});

function applySilverAge64(ctx: CanvasRenderingContext2D, rect: Rect): void {
	ctx.save();
	ctx.globalCompositeOperation = "multiply";
	ctx.fillStyle = "rgba(244, 232, 206, 0.18)";
	ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

	ctx.globalCompositeOperation = "source-over";
	drawRadialVignette(ctx, rect, 0.44, 0.38, "28, 22, 14");
	ctx.restore();
}

export const CORE_FILTERS: readonly FilterDefinition[] = [
	{
		id: "natural",
		name: "Natural",
		shortLabel: "Natural",
		cssFilter: "none",
		swatchGradient: "linear-gradient(135deg, #334155 0%, #94a3b8 100%)",
	},
	{
		id: "latverian-emerald",
		name: "Latverian Emerald",
		shortLabel: "Emerald",
		cssFilter: "contrast(1.12) saturate(0.84) brightness(0.96)",
		swatchGradient: "linear-gradient(135deg, #052e16 0%, #16a34a 60%, #4ade80 100%)",
		previewOverlayClass:
			"bg-linear-to-b from-emerald-400/20 via-emerald-600/10 to-emerald-950/45 mix-blend-soft-light",
		applyToSlot: applyLatverianEmerald,
	},
	{
		id: "brushed-chrome",
		name: "Brushed Chrome",
		shortLabel: "Chrome",
		cssFilter: "saturate(0.32) contrast(1.22) brightness(1.03)",
		swatchGradient: "linear-gradient(135deg, #1e293b 0%, #64748b 50%, #e2e8f0 100%)",
		previewOverlayClass:
			"bg-linear-to-br from-slate-200/20 via-slate-400/10 to-emerald-700/15 mix-blend-soft-light",
		applyToSlot: applyBrushedChrome,
	},
	{
		id: "incursion-glitch",
		name: "Incursion Glitch",
		shortLabel: "Glitch",
		cssFilter: "contrast(1.18) saturate(1.18)",
		swatchGradient: "linear-gradient(135deg, #ef4444 0%, #070a09 48%, #22c55e 100%)",
		previewOverlayClass:
			"bg-[repeating-linear-gradient(0deg,rgba(74,222,128,0.12)_0px,rgba(74,222,128,0.12)_1px,transparent_1px,transparent_4px)]",
		applyToSlot: applyIncursionGlitch,
	},
	{
		id: "imax-noir",
		name: "IMAX Noir",
		shortLabel: "Noir",
		cssFilter: "grayscale(1) contrast(1.32) brightness(0.94)",
		swatchGradient: "linear-gradient(135deg, #090d0c 0%, #1e293b 55%, #64748b 100%)",
		previewOverlayClass:
			"bg-[radial-gradient(circle_at_center,transparent_42%,rgba(5,7,6,0.58)_100%)]",
		applyToSlot: applyImaxNoir,
	},
	{
		id: "halftone-ink",
		name: "Halftone Ink",
		shortLabel: "Comic",
		cssFilter: "contrast(1.36) saturate(1.28) brightness(1.02)",
		swatchGradient: "linear-gradient(135deg, #0f172a 0%, #eab308 55%, #ef4444 100%)",
		previewOverlayClass:
			"bg-[radial-gradient(rgba(7,10,9,0.28)_1px,transparent_1px)] bg-size-[6px_6px]",
		applyToSlot: applyHalftoneInk,
	},
	{
		id: "quantum-realm",
		name: "Quantum Realm",
		shortLabel: "Quantum",
		cssFilter: "contrast(1.16) saturate(1.22) hue-rotate(-10deg)",
		swatchGradient: "linear-gradient(135deg, #0891b2 0%, #4f46e5 52%, #c026d3 100%)",
		previewOverlayClass:
			"bg-linear-to-br from-cyan-400/25 via-indigo-500/15 to-fuchsia-500/30 mix-blend-soft-light",
		applyToSlot: applyQuantumRealm,
	},
	{
		id: "asgard-gold",
		name: "Asgard Gold",
		shortLabel: "Asgard",
		cssFilter: "contrast(1.14) saturate(1.12) sepia(0.24) brightness(1.02)",
		swatchGradient: "linear-gradient(135deg, #451a03 0%, #d97706 55%, #fde68a 100%)",
		previewOverlayClass:
			"bg-linear-to-b from-amber-300/25 via-amber-600/15 to-amber-950/35 mix-blend-soft-light",
		applyToSlot: applyAsgardGold,
	},
	{
		id: "crimson-hex",
		name: "Crimson Hex",
		shortLabel: "Hex",
		cssFilter: "contrast(1.22) saturate(1.15) brightness(0.94)",
		swatchGradient: "linear-gradient(135deg, #450a0a 0%, #dc2626 52%, #581c87 100%)",
		previewOverlayClass:
			"bg-linear-to-br from-red-500/30 via-red-800/15 to-purple-950/40 mix-blend-soft-light",
		applyToSlot: applyCrimsonHex,
	},
	{
		id: "silver-age-64",
		name: "Silver Age '64",
		shortLabel: "Silver '64",
		cssFilter: "sepia(0.38) contrast(1.08) saturate(0.76) brightness(1.03)",
		swatchGradient: "linear-gradient(135deg, #292524 0%, #a8a29e 55%, #fef3c7 100%)",
		previewOverlayClass: "bg-amber-100/15 mix-blend-multiply",
		applyToSlot: applySilverAge64,
	},
];

export const DEFAULT_FILTER_ID = "natural";

export function findFilterById(
	filterId: string,
	filters: readonly FilterDefinition[] = CORE_FILTERS,
): FilterDefinition {
	return filters.find((filter) => filter.id === filterId) ?? filters[0];
}
