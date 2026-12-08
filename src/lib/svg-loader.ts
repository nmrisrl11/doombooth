import type { StickerDefinition } from "@/themes/types";

const svgImageCache = new Map<string, Promise<HTMLImageElement>>();

/**
 * Encodes an inline SVG string into a UTF-8 data URL.
 * Avoids Blob URL lifecycle leaks and prevents cross-origin canvas tainting.
 */
export function svgToDataUrl(svg: string): string {
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Loads and decodes an SVG string into an `HTMLImageElement`, deduplicating
 * concurrent requests and caching resolved images by `cacheKey`.
 */
export function loadSvgImage(cacheKey: string, svg: string): Promise<HTMLImageElement> {
	const existing = svgImageCache.get(cacheKey);
	if (existing) return existing;

	const promise = new Promise<HTMLImageElement>((resolve, reject) => {
		const img = new Image();
		img.decoding = "async";

		const handleLoad = () => {
			if (typeof img.decode === "function") {
				img
					.decode()
					.then(() => resolve(img))
					.catch(() => resolve(img));
				return;
			}
			resolve(img);
		};

		const handleError = () => {
			svgImageCache.delete(cacheKey);
			reject(new Error(`Failed to load SVG asset: ${cacheKey}`));
		};

		img.onload = handleLoad;
		img.onerror = handleError;
		img.src = svgToDataUrl(svg);
	});

	svgImageCache.set(cacheKey, promise);
	return promise;
}

/**
 * Preloads a batch of sticker SVGs in parallel for instant canvas export.
 */
export async function preloadSvgStickers(
	stickers: readonly Pick<StickerDefinition, "id" | "svg">[],
): Promise<void> {
	await Promise.all(stickers.map((sticker) => loadSvgImage(sticker.id, sticker.svg)));
}

export function clearSvgCache(): void {
	svgImageCache.clear();
}
