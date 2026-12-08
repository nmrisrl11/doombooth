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

function applyLatverianEmerald(ctx: CanvasRenderingContext2D, rect: Rect): void {
	ctx.save();
	ctx.globalCompositeOperation = "soft-light";
	const wash = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.height);
	wash.addColorStop(0, "rgba(34, 197, 94, 0.24)");
	wash.addColorStop(0.55, "rgba(22, 163, 74, 0.14)");
	wash.addColorStop(1, "rgba(7, 26, 16, 0.42)");
	ctx.fillStyle = wash;
	ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

	ctx.globalCompositeOperation = "source-over";
	drawRadialVignette(ctx, rect, 0.42, 0.42, "4, 14, 9");
	ctx.restore();
}

function applyBrushedChrome(ctx: CanvasRenderingContext2D, rect: Rect): void {
	ctx.save();
	ctx.globalCompositeOperation = "soft-light";
	const sheen = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.width, rect.y + rect.height);
	sheen.addColorStop(0, "rgba(203, 213, 225, 0.22)");
	sheen.addColorStop(0.5, "rgba(148, 163, 184, 0.08)");
	sheen.addColorStop(1, "rgba(22, 163, 74, 0.14)");
	ctx.fillStyle = sheen;
	ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

	ctx.globalCompositeOperation = "source-over";
	drawRadialVignette(ctx, rect, 0.48, 0.34, "7, 10, 9");
	ctx.restore();
}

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

function applyImaxNoir(ctx: CanvasRenderingContext2D, rect: Rect): void {
	ctx.save();
	ctx.globalCompositeOperation = "multiply";
	const grade = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.height);
	grade.addColorStop(0, "rgba(240, 244, 248, 0.96)");
	grade.addColorStop(1, "rgba(205, 214, 210, 0.88)");
	ctx.fillStyle = grade;
	ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

	ctx.globalCompositeOperation = "source-over";
	drawRadialVignette(ctx, rect, 0.36, 0.52, "5, 7, 6");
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
		applyToSlot: applyLatverianEmerald,
	},
	{
		id: "brushed-chrome",
		name: "Brushed Chrome",
		shortLabel: "Chrome",
		cssFilter: "grayscale(1) contrast(1.24) brightness(1.03)",
		swatchGradient: "linear-gradient(135deg, #0f172a 0%, #94a3b8 55%, #e2e8f0 100%)",
		applyToSlot: applyBrushedChrome,
	},
	{
		id: "incursion-glitch",
		name: "Incursion Glitch",
		shortLabel: "Glitch",
		cssFilter: "contrast(1.18) saturate(1.18)",
		swatchGradient: "linear-gradient(135deg, #ef4444 0%, #070a09 48%, #22c55e 100%)",
		applyToSlot: applyIncursionGlitch,
	},
	{
		id: "imax-noir",
		name: "IMAX Noir",
		shortLabel: "Noir",
		cssFilter: "contrast(1.26) saturate(0.76) brightness(0.92)",
		swatchGradient: "linear-gradient(135deg, #070a09 0%, #1f2937 55%, #64748b 100%)",
		applyToSlot: applyImaxNoir,
	},
];

export const DEFAULT_FILTER_ID = "natural";

export function findFilterById(
	filterId: string,
	filters: readonly FilterDefinition[] = CORE_FILTERS,
): FilterDefinition {
	return filters.find((filter) => filter.id === filterId) ?? filters[0];
}
