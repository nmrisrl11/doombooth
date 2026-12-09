import type { Rect } from "@/themes/types";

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
