export type LayoutId = "strip-4" | "story-9-16" | "poster-4-5" | "grid-2-2" | "suit-4-5";

export type BoothStep = "hero" | "capture" | "studio" | "not-found";

export type StickerCategory = "masks" | "arcane" | "stamps";

export type SuitBadgeMode = "title" | "emblem" | "none";

export type TicketFormat = "IMAX" | "DOLBY" | "3D" | "SCREENX" | "2D";

export interface CinemaTicketStamp {
	readonly enabled: boolean;
	readonly format: TicketFormat;
	readonly date: string;
	readonly row: string;
	readonly seat: string;
	readonly theater: string;
	/** Center X normalized to `[0, 1]` of canvas width. */
	readonly x: number;
	/** Center Y normalized to `[0, 1]` of canvas height. */
	readonly y: number;
	/** Stub width relative to canvas width (e.g. `0.42` = 42% of canvas width). */
	readonly scale: number;
	/** Clockwise rotation in degrees. */
	readonly rotation: number;
}

export interface Rect {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
	readonly radius?: number;
}

export interface SafeZones {
	readonly top: number;
	readonly bottom: number;
	readonly left: number;
	readonly right: number;
}

export interface LayoutPreset {
	readonly id: LayoutId;
	readonly name: string;
	readonly shortLabel: string;
	readonly aspectLabel: string;
	readonly width: number;
	readonly height: number;
	readonly slotCount: number;
	readonly slots: readonly Rect[];
	readonly footerRect: Rect;
	readonly safeZones: SafeZones;
}

export interface CapturedPhoto {
	readonly id: string;
	readonly src: string;
	readonly width: number;
	readonly height: number;
	readonly isObjectUrl?: boolean;
	readonly mirrored?: boolean;
	readonly capturedAt: number;
}

/**
 * Normalized sticker transform in logical canvas space (`0..1`).
 * Guarantees pixel-identical placement between the interactive overlay and full-res export.
 */
export interface PlacedSticker {
	readonly id: string;
	readonly stickerId: string;
	/** Center X normalized to `[0, 1]` of canvas width. */
	readonly x: number;
	/** Center Y normalized to `[0, 1]` of canvas height. */
	readonly y: number;
	/** Sticker width relative to canvas width (e.g., `0.24` = 24% of canvas width). */
	readonly scale: number;
	/** Clockwise rotation in degrees. */
	readonly rotation: number;
	readonly flipX: boolean;
}

export interface ThemePalette {
	readonly background: string;
	readonly surface: string;
	readonly surfaceElevated: string;
	readonly foreground: string;
	readonly muted: string;
	readonly primary: string;
	readonly primaryHover: string;
	readonly accentGlow: string;
	readonly accentSilver: string;
	readonly danger: string;
}

export interface FrameDrawContext {
	readonly ctx: CanvasRenderingContext2D;
	readonly layout: LayoutPreset;
	readonly titleText: string;
	readonly stampText: string;
	readonly watermark: string;
	readonly palette: ThemePalette;
	readonly backdropImage?: HTMLImageElement | null;
}

export interface FrameDefinition {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	/** Short metadata label displayed on the frame selector card. */
	readonly materialTag?: string;
	readonly accentHex: string;
	/** Optional same-origin artwork image composited behind photo slots. */
	readonly backdropSrc?: string;
	/** Focal crop alignment for the frame selector thumbnail. */
	readonly thumbnailPosition?: "top" | "center" | "bottom";
	/** Optional slot corner radius override (e.g. `0` for sharp comic-book panels). */
	readonly slotRadiusOverride?: number;
	readonly drawBackground: (context: FrameDrawContext) => void;
	readonly drawOverlay: (context: FrameDrawContext) => void;
}

export interface FilterDefinition {
	readonly id: string;
	readonly name: string;
	readonly shortLabel: string;
	/** CSS filter string for fast live preview & baseline canvas pass. */
	readonly cssFilter: string;
	/** CSS gradient swatch for filter selector UI. */
	readonly swatchGradient: string;
	/** Optional CSS overlay utility classes for fast live-thumbnail preview. */
	readonly previewOverlayClass?: string;
	/** Optional deterministic Canvas 2D post-processing pass applied per photo slot. */
	readonly applyToSlot?: (ctx: CanvasRenderingContext2D, rect: Rect) => void;
}

export interface StickerDefinition {
	readonly id: string;
	readonly name: string;
	readonly category: StickerCategory;
	/** Intrinsic width / height ratio matching the sticker artwork. */
	readonly aspectRatio: number;
	/** Default width relative to logical canvas width. */
	readonly defaultScale: number;
	/** Optional same-origin transparent die-cut raster artwork (e.g. `/images/stickers/*.webp`). */
	readonly imageSrc?: string;
	/** Self-contained SVG markup (`xmlns` + `viewBox`), used directly or as fallback when `imageSrc` is absent. */
	readonly svg: string;
}

export interface PhotoTransform {
	/** Horizontal pan offset normalized to slot width (`-0.5..0.5`). */
	readonly offsetX: number;
	/** Vertical pan offset normalized to slot height (`-0.5..0.5`). */
	readonly offsetY: number;
	/** Zoom multiplier (`0.65..2.4`, default `1`). */
	readonly scale: number;
	/** Clockwise rotation in degrees (`-30..30`, default `0`). */
	readonly rotation: number;
}

export interface SuitFaceOpening {
	readonly cx: number;
	readonly cy: number;
	readonly rx: number;
	readonly ry: number;
}

export interface SuitTemplateDefinition {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	/** Optional same-origin transparent raster cutout (e.g. `/images/suits/monarch-suit.webp`). */
	readonly imageSrc?: string;
	/** Self-contained SVG cutout (`viewBox="0 0 1080 1350"`) with transparent face opening. */
	readonly svg: string;
	/** Normalized face cutout ellipse (`0..1` of canvas) for live viewfinder guide & framing. */
	readonly faceOpening: SuitFaceOpening;
}

export interface StampPreset {
	readonly id: string;
	readonly label: string;
	readonly text: string;
}

export interface ThemePack {
	readonly id: string;
	readonly name: string;
	readonly tagline: string;
	readonly watermark: string;
	readonly defaultFrameId: string;
	readonly defaultFilterId: string;
	readonly defaultTitleText: string;
	readonly defaultStampText: string;
	readonly palette: ThemePalette;
	readonly frames: readonly FrameDefinition[];
	readonly filters: readonly FilterDefinition[];
	readonly stickers: readonly StickerDefinition[];
	readonly stamps: readonly StampPreset[];
	readonly suitTemplate?: SuitTemplateDefinition;
	readonly suitTemplates?: readonly SuitTemplateDefinition[];
	/** Optional sticker IDs rendered as centered theatrical poster badges above the Suit Up watermark. */
	readonly suitBadgeStickerIds?: Readonly<{
		readonly title?: string;
		readonly emblem?: string;
	}>;
}
