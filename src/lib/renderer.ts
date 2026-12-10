import { drawBottomWatermark, loadDecodedImage, traceRoundedRect } from "@/lib/canvas-utils";
import { findFilterById } from "@/lib/filters";
import { computeCoverCrop, computeStickerCanvasGeometry, getLayoutPreset } from "@/lib/layouts";
import { loadSvgImage } from "@/lib/svg-loader";
import { drawCinemaTicketStamp } from "@/lib/ticket-stamp";
import type {
	CapturedPhoto,
	CinemaTicketStamp,
	FrameDefinition,
	LayoutId,
	PhotoTransform,
	PlacedSticker,
	Rect,
	StickerDefinition,
	SuitBadgeMode,
	SuitTemplateDefinition,
	ThemePack,
} from "@/themes/types";

export interface RenderBoothOptions {
	readonly theme: ThemePack;
	readonly layoutId: LayoutId;
	readonly slots: readonly (CapturedPhoto | null)[];
	readonly frameId: string;
	readonly filterId: string;
	readonly titleText?: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	/** Optional Cinema Ticket Stub overlay (`IMAX · DEC 16 · ROW / SEAT`). */
	readonly ticketStamp?: CinemaTicketStamp;
	/** Optional Suit Up template id (defaults to `theme.suitTemplate`). */
	readonly suitId?: string;
	/** Optional centered theatrical badge above the Suit Up watermark (`title` | `emblem` | `none`). */
	readonly suitBadge?: SuitBadgeMode;
	/** Optional face/photo fit transform applied inside slots (used by Suit Up mode). */
	readonly photoTransform?: PhotoTransform;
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
const stickerImageCache = new Map<string, Promise<HTMLImageElement | null>>();
const photoImageCache = new Map<string, Promise<HTMLImageElement | null>>();
const MAX_CACHED_PHOTOS = 12;

function loadCachedPhotoImage(src: string): Promise<HTMLImageElement | null> {
	const existing = photoImageCache.get(src);
	if (existing) return existing;

	if (photoImageCache.size >= MAX_CACHED_PHOTOS) {
		const oldestKey = photoImageCache.keys().next().value;
		if (oldestKey) {
			photoImageCache.delete(oldestKey);
		}
	}

	const promise = loadDecodedImage(
		src,
		"Failed to load captured photo for canvas rendering.",
	).catch(() => {
		photoImageCache.delete(src);
		return null;
	});
	photoImageCache.set(src, promise);
	return promise;
}

function loadBackdropImage(src: string): Promise<HTMLImageElement | null> {
	const existing = backdropImageCache.get(src);
	if (existing) return existing;

	const promise = loadDecodedImage(src, "Failed to load backdrop image.").catch(() => {
		backdropImageCache.delete(src);
		return null;
	});
	backdropImageCache.set(src, promise);
	return promise;
}

function loadStickerRasterImage(src: string): Promise<HTMLImageElement | null> {
	const existing = stickerImageCache.get(src);
	if (existing) return existing;

	const promise = loadDecodedImage(src, "Failed to load sticker image.").catch(() => {
		stickerImageCache.delete(src);
		return null;
	});
	stickerImageCache.set(src, promise);
	return promise;
}

async function loadStickerAsset(def: StickerDefinition): Promise<HTMLImageElement | null> {
	if (def.imageSrc) {
		const raster = await loadStickerRasterImage(def.imageSrc);
		if (raster) return raster;
	}
	return loadSvgImage(def.id, def.svg).catch(() => null);
}

async function loadSuitOverlayAsset(
	suit: SuitTemplateDefinition,
): Promise<HTMLImageElement | null> {
	if (suit.imageSrc) {
		const raster = await loadBackdropImage(suit.imageSrc);
		if (raster) return raster;
	}
	return loadSvgImage(`suit-${suit.id}`, suit.svg).catch(() => null);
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

function resolveSuitTemplate(
	theme: ThemePack,
	suitId?: string,
): SuitTemplateDefinition | undefined {
	if (suitId && theme.suitTemplates?.length) {
		const matched = theme.suitTemplates.find((template) => template.id === suitId);
		if (matched) return matched;
	}
	return theme.suitTemplate ?? theme.suitTemplates?.[0];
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
		titleText,
		stampText,
		showStamp,
		ticketStamp,
		suitId,
		suitBadge = "title",
		photoTransform,
		stickers = [],
		includeStickers = true,
		targetCanvas,
		signal,
		yieldBetweenSlots = false,
	} = options;

	const layout = getLayoutPreset(layoutId);
	const isSuitMode = layoutId === "suit-4-5";
	const activeSuit = isSuitMode ? resolveSuitTemplate(theme, suitId) : undefined;
	const frame = findFrameById(frameId, theme.frames);
	const filter = findFilterById(filterId, theme.filters);
	const effectiveTitle = showStamp ? (titleText ?? theme.defaultTitleText).trim() : "";
	const effectiveStamp = showStamp ? stampText.trim() : "";

	// Start font readiness, backdrop image, photo decoding, and sticker SVG loading in parallel.
	const fontsPromise = waitForFonts();
	const backdropPromise =
		!isSuitMode && frame.backdropSrc ? loadBackdropImage(frame.backdropSrc) : Promise.resolve(null);
	const suitOverlayPromise = activeSuit ? loadSuitOverlayAsset(activeSuit) : Promise.resolve(null);

	const photoPromises = layout.slots.map((_, index) => {
		const photo = slots[index];
		return photo ? loadCachedPhotoImage(photo.src) : Promise.resolve(null);
	});

	const stickerMap = buildStickerMap(theme.stickers);
	const suitBadgeStickerId =
		isSuitMode && suitBadge !== "none" ? theme.suitBadgeStickerIds?.[suitBadge] : undefined;
	const suitBadgeDef = suitBadgeStickerId ? stickerMap.get(suitBadgeStickerId) : undefined;
	const suitBadgePromise = suitBadgeDef ? loadStickerAsset(suitBadgeDef) : Promise.resolve(null);

	const stickerImagePromises =
		includeStickers && !isSuitMode
			? stickers.map((placed) => {
					const def = stickerMap.get(placed.stickerId);
					if (!def) return Promise.resolve(null);
					return loadStickerAsset(def);
				})
			: [];

	const [, loadedBackdrop, loadedSuitOverlay, loadedSuitBadge, loadedPhotos, loadedStickers] =
		await Promise.all([
			fontsPromise,
			backdropPromise,
			suitOverlayPromise,
			suitBadgePromise,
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
		titleText: effectiveTitle,
		stampText: effectiveStamp,
		watermark: theme.watermark,
		palette: theme.palette,
		backdropImage: loadedBackdrop,
	};

	// 1. Frame background (Suit Up uses a clean obsidian base; its suit + backdrop asset owns the canvas)
	if (isSuitMode) {
		ctx.fillStyle = "#050807";
		ctx.fillRect(0, 0, layout.width, layout.height);
	} else {
		frame.drawBackground(frameContext);
	}

	// 2. Photo slots with centered `cover` crop (+ active filter for standard formats)
	for (let i = 0; i < layout.slots.length; i++) {
		if (signal?.aborted) {
			throw new DOMException("Canvas render aborted", "AbortError");
		}

		const baseSlotRect = layout.slots[i];
		const slotRect =
			!isSuitMode && frame.slotRadiusOverride !== undefined
				? { ...baseSlotRect, radius: frame.slotRadiusOverride }
				: baseSlotRect;
		const img = loadedPhotos[i];

		ctx.save();
		traceRoundedRect(ctx, slotRect);
		ctx.clip();

		if (img) {
			const srcW = img.naturalWidth || img.width;
			const srcH = img.naturalHeight || img.height;
			const crop = computeCoverCrop(srcW, srcH, slotRect.width, slotRect.height);

			ctx.save();
			if (!isSuitMode && "filter" in ctx && filter.cssFilter !== "none") {
				ctx.filter = filter.cssFilter;
			}
			const hasTransform =
				photoTransform !== undefined &&
				(photoTransform.offsetX !== 0 ||
					photoTransform.offsetY !== 0 ||
					photoTransform.scale !== 1 ||
					photoTransform.rotation !== 0);
			if (hasTransform) {
				const cx = slotRect.x + slotRect.width / 2 + photoTransform.offsetX * slotRect.width;
				const cy = slotRect.y + slotRect.height / 2 + photoTransform.offsetY * slotRect.height;
				ctx.translate(cx, cy);
				if (photoTransform.rotation !== 0) {
					ctx.rotate((photoTransform.rotation * Math.PI) / 180);
				}
				if (photoTransform.scale !== 1) {
					ctx.scale(photoTransform.scale, photoTransform.scale);
				}
				ctx.drawImage(
					img,
					crop.sx,
					crop.sy,
					crop.sWidth,
					crop.sHeight,
					-slotRect.width / 2,
					-slotRect.height / 2,
					slotRect.width,
					slotRect.height,
				);
			} else {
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
			}
			ctx.restore();

			if (!isSuitMode) {
				filter.applyToSlot?.(ctx, slotRect);
			}
		} else {
			drawEmptySlotPlaceholder(ctx, slotRect, i, theme);
		}

		ctx.restore();

		if (yieldBetweenSlots && i < layout.slots.length - 1) {
			await yieldToMain();
		}
	}

	// 2b. Optional Suit Up foreground cutout (armored hood & cloak composited over the photo slot)
	if (loadedSuitOverlay) {
		ctx.save();
		ctx.drawImage(loadedSuitOverlay, 0, 0, layout.width, layout.height);
		ctx.restore();
	}

	// 3. Frame overlay (standard formats) OR Suit Up badge + subtle bottom watermark
	if (isSuitMode) {
		if (loadedSuitBadge && suitBadgeDef) {
			const targetWidth =
				suitBadge === "emblem" ? Math.round(layout.width * 0.16) : Math.round(layout.width * 0.56);
			const targetHeight = Math.round(targetWidth / suitBadgeDef.aspectRatio);
			const badgeX = Math.round((layout.width - targetWidth) / 2);
			const badgeY = layout.footerRect.y + layout.footerRect.height - targetHeight - 16;

			ctx.save();
			ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
			ctx.shadowBlur = 18;
			ctx.shadowOffsetY = 6;
			ctx.drawImage(loadedSuitBadge, badgeX, badgeY, targetWidth, targetHeight);
			ctx.restore();
		}
		drawBottomWatermark(ctx, layout, theme.watermark);
	} else {
		frame.drawOverlay(frameContext);
	}

	// 3b. Optional Cinema Ticket Stub overlay (rendered on export; DOM overlay handles live drag/scale/rotate)
	if (includeStickers && ticketStamp?.enabled) {
		drawCinemaTicketStamp(ctx, layout, ticketStamp);
	}

	// 4. Placed vector stickers (standard formats only)
	if (includeStickers && !isSuitMode && stickers.length > 0) {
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
			// Immediately release the full-res offscreen GPU/RGBA backing buffer (especially important on iOS Safari).
			canvas.width = 0;
			canvas.height = 0;
			if (!blob) {
				reject(new Error("Failed to encode PNG export blob."));
				return;
			}
			resolve(blob);
		}, "image/png");
	});
}
