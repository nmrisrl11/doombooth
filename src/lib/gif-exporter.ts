import { type RenderBoothOptions, renderBoothCanvas } from "@/lib/renderer";
import type { CapturedPhoto } from "@/themes/types";

export const GIF_EXPORT_WIDTH = 540;
export const GIF_EXPORT_HEIGHT = 675;

export type GifMotionMode = "loop" | "boomerang";
export type GifPaceId = "fast" | "normal" | "slow";

export interface GifPaceOption {
	readonly id: GifPaceId;
	readonly label: string;
	readonly delayMs: number;
}

export const GIF_PACE_OPTIONS: readonly GifPaceOption[] = [
	{ id: "fast", label: "Fast", delayMs: 350 },
	{ id: "normal", label: "Normal", delayMs: 550 },
	{ id: "slow", label: "Slow", delayMs: 800 },
];

export function getGifDelayMs(pace: GifPaceId): number {
	return GIF_PACE_OPTIONS.find((option) => option.id === pace)?.delayMs ?? 550;
}

/**
 * Returns `true` when the session has at least 2 captured photos to animate.
 */
export function supportsAnimatedGif(slots: readonly (CapturedPhoto | null)[]): boolean {
	let count = 0;
	for (const slot of slots) {
		if (slot) count += 1;
		if (count >= 2) return true;
	}
	return false;
}

/**
 * Computes the playback frame-index sequence for Loop (`0, 1, 2, 3`)
 * or Boomerang (`0, 1, 2, 3, 2, 1`).
 */
export function buildGifFrameOrder(frameCount: number, mode: GifMotionMode): number[] {
	if (frameCount <= 0) return [];
	const forward = Array.from({ length: frameCount }, (_, index) => index);
	if (mode === "loop" || frameCount <= 2) {
		return forward;
	}
	const reverse: number[] = [];
	for (let i = frameCount - 2; i >= 1; i--) {
		reverse.push(i);
	}
	return [...forward, ...reverse];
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

export interface EncodeGifFramesOptions {
	readonly mode: GifMotionMode;
	readonly delayMs: number;
	readonly signal?: AbortSignal;
}

/**
 * Dynamically imports `gifenc`, quantizes each unique RGBA frame once, and
 * encodes a looping GIF byte stream (reusing quantized frames for Boomerang).
 */
export async function encodeRgbaFramesToGifBytes(
	frames: readonly Uint8ClampedArray[],
	width: number,
	height: number,
	options: EncodeGifFramesOptions,
): Promise<Uint8Array> {
	if (frames.length === 0) {
		throw new Error("At least one frame is required to encode a GIF.");
	}
	if (options.signal?.aborted) {
		throw new DOMException("GIF encoding aborted", "AbortError");
	}

	const { GIFEncoder, quantize, applyPalette } = await import("gifenc");

	if (options.signal?.aborted) {
		throw new DOMException("GIF encoding aborted", "AbortError");
	}

	const encodedFrames: Array<{
		readonly indexed: Uint8Array;
		readonly palette: ReturnType<typeof quantize>;
	}> = [];

	for (let i = 0; i < frames.length; i++) {
		if (options.signal?.aborted) {
			throw new DOMException("GIF encoding aborted", "AbortError");
		}
		const rgba = frames[i];
		const palette = quantize(rgba, 256);
		const indexed = applyPalette(rgba, palette);
		encodedFrames.push({ indexed, palette });

		if (i < frames.length - 1) {
			await yieldToMain();
		}
	}

	if (options.signal?.aborted) {
		throw new DOMException("GIF encoding aborted", "AbortError");
	}

	const gif = GIFEncoder();
	const sequence = buildGifFrameOrder(encodedFrames.length, options.mode);

	for (let step = 0; step < sequence.length; step++) {
		const frame = encodedFrames[sequence[step]];
		gif.writeFrame(frame.indexed, width, height, {
			palette: frame.palette,
			delay: options.delayMs,
			repeat: step === 0 ? 0 : undefined,
		});
	}

	gif.finish();
	return gif.bytes();
}

export interface ExportBoothGifOptions extends Omit<
	RenderBoothOptions,
	"includeStickers" | "targetCanvas"
> {
	readonly mode: GifMotionMode;
	readonly pace: GifPaceId;
}

/**
 * Renders each captured photo into a crisp `540×675` (4:5) framed flipbook card
 * using the active Frame, Filter, Bottom Stamp, and Watermark, and encodes an
 * animated GIF `Blob`.
 */
export async function exportBoothGifBlob(options: ExportBoothGifOptions): Promise<Blob> {
	const photos = options.slots.filter((slot): slot is CapturedPhoto => slot !== null);
	if (photos.length < 2) {
		throw new Error("At least 2 captured photos are required to create an animated GIF.");
	}

	const fullCanvas = document.createElement("canvas");
	const scaledCanvas = document.createElement("canvas");
	scaledCanvas.width = GIF_EXPORT_WIDTH;
	scaledCanvas.height = GIF_EXPORT_HEIGHT;

	const scaledCtx = scaledCanvas.getContext("2d", { willReadFrequently: true });
	if (!scaledCtx) {
		throw new Error("2D canvas context is unavailable for GIF export.");
	}
	scaledCtx.imageSmoothingEnabled = true;
	scaledCtx.imageSmoothingQuality = "high";

	const rgbaFrames: Uint8ClampedArray[] = [];

	try {
		for (let i = 0; i < photos.length; i++) {
			if (options.signal?.aborted) {
				throw new DOMException("GIF export aborted", "AbortError");
			}

			await renderBoothCanvas({
				theme: options.theme,
				layoutId: "poster-4-5",
				slots: [photos[i]],
				frameId: options.frameId,
				filterId: options.filterId,
				titleText: options.titleText,
				stampText: options.stampText,
				showStamp: options.showStamp,
				includeStickers: false,
				targetCanvas: fullCanvas,
				signal: options.signal,
			});

			scaledCtx.clearRect(0, 0, GIF_EXPORT_WIDTH, GIF_EXPORT_HEIGHT);
			scaledCtx.drawImage(fullCanvas, 0, 0, GIF_EXPORT_WIDTH, GIF_EXPORT_HEIGHT);
			const imageData = scaledCtx.getImageData(0, 0, GIF_EXPORT_WIDTH, GIF_EXPORT_HEIGHT);
			rgbaFrames.push(imageData.data);

			if (i < photos.length - 1) {
				await yieldToMain();
			}
		}
	} finally {
		// Immediately release offscreen GPU/RGBA backing buffers (critical on iOS Safari).
		fullCanvas.width = 0;
		fullCanvas.height = 0;
		scaledCanvas.width = 0;
		scaledCanvas.height = 0;
	}

	const gifBytes = await encodeRgbaFramesToGifBytes(
		rgbaFrames,
		GIF_EXPORT_WIDTH,
		GIF_EXPORT_HEIGHT,
		{
			mode: options.mode,
			delayMs: getGifDelayMs(options.pace),
			signal: options.signal,
		},
	);

	return new Blob([new Uint8Array(gifBytes)], { type: "image/gif" });
}
