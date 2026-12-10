/// <reference types="vite/client" />

interface ImportMetaEnv {
	/**
	 * Optional Cloudflare R2 public bucket URL (e.g. `https://pub-xxxx.r2.dev` or a custom domain).
	 * When unset, R2-managed tiers (`frames/`, `stickers/`, `suits/`) fall back to local `/images/*`.
	 */
	readonly VITE_R2_ASSETS_URL?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}

declare module "gifenc" {
	export type RgbColor = [number, number, number];
	export type GifPalette = RgbColor[];

	export interface GifFrameOptions {
		readonly palette?: GifPalette;
		readonly delay?: number;
		readonly repeat?: number;
		readonly transparent?: boolean;
		readonly transparentIndex?: number;
		readonly dispose?: number;
		readonly first?: boolean;
	}

	export interface GifEncoderInstance {
		writeFrame(index: Uint8Array, width: number, height: number, options?: GifFrameOptions): void;
		finish(): void;
		bytes(): Uint8Array;
	}

	export function GIFEncoder(): GifEncoderInstance;
	export function quantize(
		rgba: Uint8Array | Uint8ClampedArray,
		maxColors: number,
		options?: { readonly format?: "rgb565" | "rgb444" | "rgba4444" },
	): GifPalette;
	export function applyPalette(
		rgba: Uint8Array | Uint8ClampedArray,
		palette: GifPalette,
		format?: "rgb565" | "rgb444" | "rgba4444",
	): Uint8Array;
}

declare module "gifenc" {
	export type RgbColor = [number, number, number];
	export type GifPalette = RgbColor[];

	export interface GifFrameOptions {
		readonly palette?: GifPalette;
		readonly delay?: number;
		readonly repeat?: number;
		readonly transparent?: boolean;
		readonly transparentIndex?: number;
		readonly dispose?: number;
		readonly first?: boolean;
	}

	export interface GifEncoderInstance {
		writeFrame(index: Uint8Array, width: number, height: number, options?: GifFrameOptions): void;
		finish(): void;
		bytes(): Uint8Array;
	}

	export function GIFEncoder(): GifEncoderInstance;
	export function quantize(
		rgba: Uint8Array | Uint8ClampedArray,
		maxColors: number,
		options?: { readonly format?: "rgb565" | "rgb444" | "rgba4444" },
	): GifPalette;
	export function applyPalette(
		rgba: Uint8Array | Uint8ClampedArray,
		palette: GifPalette,
		format?: "rgb565" | "rgb444" | "rgba4444",
	): Uint8Array;
}
