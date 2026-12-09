import type { LayoutId, LayoutPreset, PlacedSticker, Rect } from "@/themes/types";

export interface CropRect {
	readonly sx: number;
	readonly sy: number;
	readonly sWidth: number;
	readonly sHeight: number;
}

export interface CanvasStickerGeometry {
	readonly cx: number;
	readonly cy: number;
	readonly width: number;
	readonly height: number;
}

const STRIP_4: LayoutPreset = {
	id: "strip-4",
	name: "4-Cut Strip",
	shortLabel: "4-Cut",
	aspectLabel: "1:3",
	width: 600,
	height: 1800,
	slotCount: 4,
	slots: [
		{ x: 36, y: 44, width: 528, height: 364, radius: 12 },
		{ x: 36, y: 432, width: 528, height: 364, radius: 12 },
		{ x: 36, y: 820, width: 528, height: 364, radius: 12 },
		{ x: 36, y: 1208, width: 528, height: 364, radius: 12 },
	],
	footerRect: { x: 36, y: 1596, width: 528, height: 168 },
	safeZones: { top: 44, bottom: 228, left: 36, right: 36 },
};

const STORY_9_16: LayoutPreset = {
	id: "story-9-16",
	name: "Story / TikTok",
	shortLabel: "9:16",
	aspectLabel: "9:16",
	width: 1080,
	height: 1920,
	slotCount: 1,
	slots: [{ x: 54, y: 180, width: 972, height: 1440, radius: 24 }],
	footerRect: { x: 54, y: 1644, width: 972, height: 216 },
	// Keeps top 14% (~269px) and bottom 20% (~384px) clear of IG/TikTok UI overlays.
	safeZones: { top: 269, bottom: 384, left: 54, right: 54 },
};

const POSTER_4_5: LayoutPreset = {
	id: "poster-4-5",
	name: "IG Poster",
	shortLabel: "4:5",
	aspectLabel: "4:5",
	width: 1080,
	height: 1350,
	slotCount: 1,
	slots: [{ x: 54, y: 72, width: 972, height: 1044, radius: 20 }],
	footerRect: { x: 54, y: 1136, width: 972, height: 166 },
	safeZones: { top: 72, bottom: 234, left: 54, right: 54 },
};

const GRID_2_2: LayoutPreset = {
	id: "grid-2-2",
	name: "2×2 Grid",
	shortLabel: "2×2",
	aspectLabel: "1:1",
	width: 1080,
	height: 1080,
	slotCount: 4,
	slots: [
		{ x: 44, y: 44, width: 484, height: 412, radius: 16 },
		{ x: 552, y: 44, width: 484, height: 412, radius: 16 },
		{ x: 44, y: 480, width: 484, height: 412, radius: 16 },
		{ x: 552, y: 480, width: 484, height: 412, radius: 16 },
	],
	footerRect: { x: 44, y: 912, width: 992, height: 128 },
	safeZones: { top: 44, bottom: 188, left: 44, right: 44 },
};

const SUIT_4_5: LayoutPreset = {
	id: "suit-4-5",
	name: "Suit Up",
	shortLabel: "Suit Up",
	aspectLabel: "4:5",
	width: 1080,
	height: 1350,
	slotCount: 1,
	// Centered over the monarch-suit.webp hood face opening (x=376..703, y=209..672) with generous pan/zoom margin.
	slots: [{ x: 286, y: 119, width: 508, height: 643, radius: 0 }],
	footerRect: { x: 54, y: 1136, width: 972, height: 166 },
	safeZones: { top: 72, bottom: 234, left: 54, right: 54 },
};

export const LAYOUT_PRESETS: readonly LayoutPreset[] = [
	STRIP_4,
	STORY_9_16,
	POSTER_4_5,
	GRID_2_2,
	SUIT_4_5,
];

export const LAYOUT_BY_ID: Readonly<Record<LayoutId, LayoutPreset>> = {
	"strip-4": STRIP_4,
	"story-9-16": STORY_9_16,
	"poster-4-5": POSTER_4_5,
	"grid-2-2": GRID_2_2,
	"suit-4-5": SUIT_4_5,
};

export const DEFAULT_LAYOUT_ID: LayoutId = "strip-4";

export function getLayoutPreset(layoutId: LayoutId): LayoutPreset {
	return LAYOUT_BY_ID[layoutId];
}

/**
 * Computes centered `object-fit: cover` source crop coordinates so an image
 * fills a destination slot without distortion or letterboxing.
 */
export function computeCoverCrop(
	srcWidth: number,
	srcHeight: number,
	destWidth: number,
	destHeight: number,
): CropRect {
	if (srcWidth <= 0 || srcHeight <= 0 || destWidth <= 0 || destHeight <= 0) {
		return { sx: 0, sy: 0, sWidth: Math.max(0, srcWidth), sHeight: Math.max(0, srcHeight) };
	}

	const srcAspect = srcWidth / srcHeight;
	const destAspect = destWidth / destHeight;

	if (srcAspect > destAspect) {
		// Source is wider than destination — crop left and right equally.
		const sWidth = srcHeight * destAspect;
		const sx = (srcWidth - sWidth) / 2;
		return { sx, sy: 0, sWidth, sHeight: srcHeight };
	}

	if (srcAspect < destAspect) {
		// Source is taller than destination — crop top and bottom equally.
		const sHeight = srcWidth / destAspect;
		const sy = (srcHeight - sHeight) / 2;
		return { sx: 0, sy, sWidth: srcWidth, sHeight };
	}

	return { sx: 0, sy: 0, sWidth: srcWidth, sHeight: srcHeight };
}

/**
 * Converts a sticker's normalized `[0..1]` transform into pixel geometry
 * on a target canvas of `(canvasWidth, canvasHeight)`.
 */
export function computeStickerCanvasGeometry(
	sticker: Pick<PlacedSticker, "x" | "y" | "scale">,
	aspectRatio: number,
	canvasWidth: number,
	canvasHeight: number,
): CanvasStickerGeometry {
	const safeAspect = aspectRatio > 0 ? aspectRatio : 1;
	const width = sticker.scale * canvasWidth;
	const height = width / safeAspect;
	return {
		cx: sticker.x * canvasWidth,
		cy: sticker.y * canvasHeight,
		width,
		height,
	};
}

/**
 * Clamps a numeric value to `[min, max]`.
 */
export function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

/**
 * Checks whether a rectangle lies completely inside `(width, height)`.
 */
export function isRectWithinBounds(rect: Rect, width: number, height: number): boolean {
	return (
		rect.x >= 0 &&
		rect.y >= 0 &&
		rect.width > 0 &&
		rect.height > 0 &&
		rect.x + rect.width <= width &&
		rect.y + rect.height <= height
	);
}
