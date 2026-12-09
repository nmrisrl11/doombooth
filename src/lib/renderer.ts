import { findFilterById } from "@/lib/filters";
import { computeCoverCrop, computeStickerCanvasGeometry, getLayoutPreset } from "@/lib/layouts";
import { loadSvgImage } from "@/lib/svg-loader";
import type {
	CapturedPhoto,
	FrameDefinition,
	LayoutId,
	PlacedSticker,
	Rect,
	StickerDefinition,
	ThemePack,
} from "@/themes/types";

export interface RenderBoothOptions {
	readonly theme: ThemePack;
	readonly layoutId: LayoutId;
	readonly slots: readonly (CapturedPhoto | null)[];
	readonly frameId: string;
	readonly filterId: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	readonly stickers?: readonly PlacedSticker[];
	/** Draw placed stickers onto the canvas (true for PNG export, false when DOM overlay handles them). */
	readonly includeStickers?: boolean;
	/** Optional target canvas to paint into; creates an offscreen canvas if omitted. */
	readonly targetCanvas?: HTMLCanvasElement;
	/** Optional AbortSignal to cancel stale async preview renders. */
	readonly signal?: AbortSignal;
	/** Yield to the main thread between slots to preserve INP during full-res export. */
	readonly yieldBetweenSlots?: boolean;
}

interface SchedulerWithYield {
	yield?: () => Promise<void>;
}

async function yieldToMain(): Promise<void> {
	if (typeof globalThis !== "undefined" && "scheduler" in globalThis) {
		const sched = (globalThis as unknown as { scheduler?: SchedulerWithYield }).scheduler;
		if (typeof sched?.yield === "function") {
			await sched.yield();
			return;
		}
	}
	await new Promise<void>((resolve) => {
		setTimeout(resolve, 0);
	});
}

async function waitForFonts(): Promise<void> {
	if (typeof document !== "undefined" && "fonts" in document && document.fonts?.ready) {
		await document.fonts.ready;
	}
}

const backdropImageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadBackdropImage(src: string): Promise<HTMLImageElement | null> {
	const existing = backdropImageCache.get(src);
	if (existing) return existing;

	const promise = loadPhotoImage(src).catch(() => {
		backdropImageCache.delete(src);
		return null;
	});
	backdropImageCache.set(src, promise);
	return promise;
}

function loadPhotoImage(src: string): Promise<HTMLImageElement> {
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
		img.onerror = () => reject(new Error("Failed to load captured photo for canvas rendering."));
		img.src = src;
	});
}

function traceSlotPath(ctx: CanvasRenderingContext2D, rect: Rect): void {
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

function drawEmptySlotPlaceholder(
	ctx: CanvasRenderingContext2D,
	rect: Rect,
	index: number,
	theme: ThemePack,
): void {
	ctx.save();
	ctx.fillStyle = theme.palette.surface;
	ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

	ctx.fillStyle = theme.palette.muted;
	ctx.font = '500 22px "JetBrains Mono Variable", "JetBrains Mono", monospace';
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(`SLOT 0${index + 1}`, rect.x + rect.width / 2, rect.y + rect.height / 2);
	ctx.restore();
}

function findFrameById(frameId: string, frames: readonly FrameDefinition[]): FrameDefinition {
	return frames.find((frame) => frame.id === frameId) ?? frames[0];
}

function buildStickerMap(
	stickers: readonly StickerDefinition[],
): ReadonlyMap<string, StickerDefinition> {
	const map = new Map<string, StickerDefinition>();
	for (const sticker of stickers) {
		map.set(sticker.id, sticker);
	}
	return map;
}

/**
 * Deterministically renders the complete booth composite (background, photos with
 * `cover` crop + filter, frame overlay, stamp text, and optional SVG stickers)
 * onto an HTML5 `<canvas>` at exact logical resolution.
 */
export async function renderBoothCanvas(options: RenderBoothOptions): Promise<HTMLCanvasElement> {
	const {
		theme,
		layoutId,
		slots,
		frameId,
		filterId,
		stampText,
		showStamp,
		stickers = [],
		includeStickers = true,
		targetCanvas,
		signal,
		yieldBetweenSlots = false,
	} = options;

	const layout = getLayoutPreset(layoutId);
	const frame = findFrameById(frameId, theme.frames);
	const filter = findFilterById(filterId, theme.filters);
	const effectiveStamp = showStamp ? stampText.trim() : "";

	// Start font readiness, backdrop image, photo decoding, and sticker SVG loading in parallel.
	const fontsPromise = waitForFonts();
	const backdropPromise = frame.backdropSrc
		? loadBackdropImage(frame.backdropSrc)
		: Promise.resolve(null);

	const photoPromises = layout.slots.map((_, index) => {
		const photo = slots[index];
		return photo ? loadPhotoImage(photo.src).catch(() => null) : Promise.resolve(null);
	});

	const stickerMap = buildStickerMap(theme.stickers);
	const stickerImagePromises = includeStickers
		? stickers.map((placed) => {
				const def = stickerMap.get(placed.stickerId);
				if (!def) return Promise.resolve(null);
				return loadSvgImage(def.id, def.svg).catch(() => null);
			})
		: [];

	const [, loadedBackdrop, loadedPhotos, loadedStickers] = await Promise.all([
		fontsPromise,
		backdropPromise,
		Promise.all(photoPromises),
		Promise.all(stickerImagePromises),
	]);

	if (signal?.aborted) {
		throw new DOMException("Canvas render aborted", "AbortError");
	}

	const canvas = targetCanvas ?? document.createElement("canvas");
	if (canvas.width !== layout.width) {
		canvas.width = layout.width;
	}
	if (canvas.height !== layout.height) {
		canvas.height = layout.height;
	}

	const ctx = canvas.getContext("2d");
	if (!ctx) {
		throw new Error("2D canvas context is unavailable.");
	}

	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = "high";
	ctx.clearRect(0, 0, layout.width, layout.height);

	const frameContext = {
		ctx,
		layout,
		stampText: effectiveStamp,
		watermark: theme.watermark,
		palette: theme.palette,
		backdropImage: loadedBackdrop,
	};

	// 1. Frame background
	frame.drawBackground(frameContext);

	// 2. Photo slots with centered `cover` crop + active filter
	for (let i = 0; i < layout.slots.length; i++) {
		if (signal?.aborted) {
			throw new DOMException("Canvas render aborted", "AbortError");
		}

		const baseSlotRect = layout.slots[i];
		const slotRect =
			frame.slotRadiusOverride !== undefined
				? { ...baseSlotRect, radius: frame.slotRadiusOverride }
				: baseSlotRect;
		const img = loadedPhotos[i];

		ctx.save();
		traceSlotPath(ctx, slotRect);
		ctx.clip();

		if (img) {
			const srcW = img.naturalWidth || img.width;
			const srcH = img.naturalHeight || img.height;
			const crop = computeCoverCrop(srcW, srcH, slotRect.width, slotRect.height);

			ctx.save();
			if ("filter" in ctx && filter.cssFilter !== "none") {
				ctx.filter = filter.cssFilter;
			}
			ctx.drawImage(
				img,
				crop.sx,
				crop.sy,
				crop.sWidth,
				crop.sHeight,
				slotRect.x,
				slotRect.y,
				slotRect.width,
				slotRect.height,
			);
			ctx.restore();

			filter.applyToSlot?.(ctx, slotRect);
		} else {
			drawEmptySlotPlaceholder(ctx, slotRect, i, theme);
		}

		ctx.restore();

		if (yieldBetweenSlots && i < layout.slots.length - 1) {
			await yieldToMain();
		}
	}

	// 3. Frame overlay (borders, HUD ticks, watermark & stamp text)
	frame.drawOverlay(frameContext);

	// 4. Placed vector stickers (pixel-aligned to normalized 0..1 coordinates)
	if (includeStickers && stickers.length > 0) {
		for (let i = 0; i < stickers.length; i++) {
			const placed = stickers[i];
			const def = stickerMap.get(placed.stickerId);
			const stickerImg = loadedStickers[i];
			if (!def || !stickerImg) continue;

			const geom = computeStickerCanvasGeometry(
				placed,
				def.aspectRatio,
				layout.width,
				layout.height,
			);

			ctx.save();
			ctx.translate(geom.cx, geom.cy);
			ctx.rotate((placed.rotation * Math.PI) / 180);
			if (placed.flipX) {
				ctx.scale(-1, 1);
			}
			ctx.drawImage(stickerImg, -geom.width / 2, -geom.height / 2, geom.width, geom.height);
			ctx.restore();
		}
	}

	return canvas;
}

/**
 * Renders the booth composition at full native resolution and exports it as a PNG `Blob`.
 */
export async function exportBoothPngBlob(
	options: Omit<RenderBoothOptions, "includeStickers" | "targetCanvas">,
): Promise<Blob> {
	const canvas = await renderBoothCanvas({
		...options,
		includeStickers: true,
		yieldBetweenSlots: true,
	});

	return new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (!blob) {
				reject(new Error("Failed to encode PNG export blob."));
				return;
			}
			resolve(blob);
		}, "image/png");
	});
}
