import type { LayoutPreset, Rect } from "@/themes/types";

const WATERMARK_FONT_SANS =
	'"Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif';

/**
 * Traces a rectangle (or rounded rectangle when radius > 0) onto a Canvas 2D context.
 */
export function traceRoundedRect(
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

/**
 * Loads an image URL and awaits `img.decode()` when available so Canvas 2D
 * draws never stutter or paint half-decoded bitmaps.
 */
export function loadDecodedImage(
	src: string,
	errorMessage = "Failed to load image asset.",
): Promise<HTMLImageElement> {
	return new Promise<HTMLImageElement>((resolve, reject) => {
		const img = new Image();
		if (!src.startsWith("data:") && !src.startsWith("blob:")) {
			img.crossOrigin = "anonymous";
		}
		img.decoding = "async";
		img.onload = () => {
			if (typeof img.decode === "function") {
				img
					.decode()
					.then(() => resolve(img))
					.catch(() => resolve(img));
				return;
			}
			resolve(img);
		};
		img.onerror = () => reject(new Error(errorMessage));
		img.src = src;
	});
}

/**
 * Draws the subtle fixed site credit watermark strictly below `layout.footerRect`.
 * Shared between themed frames and watermark-only modes (e.g., Suit Up).
 */
export function drawBottomWatermark(
	ctx: CanvasRenderingContext2D,
	layout: LayoutPreset,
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
	ctx.fillStyle = "rgba(226, 232, 240, 0.4)";
	ctx.font = `500 ${isStrip ? 11 : 15}px ${WATERMARK_FONT_SANS}`;
	ctx.fillText(watermark, layout.width / 2, watermarkY, footerRect.width - 16);
	ctx.restore();
}
