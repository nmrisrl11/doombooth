import { describe, expect, it } from "vitest";
import {
	buildGifFrameOrder,
	encodeRgbaFramesToGifBytes,
	getGifDelayMs,
	supportsAnimatedGif,
} from "@/lib/gif-exporter";
import type { CapturedPhoto } from "@/themes/types";

function makeSolidRgbaFrame(
	width: number,
	height: number,
	r: number,
	g: number,
	b: number,
): Uint8ClampedArray {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let i = 0; i < data.length; i += 4) {
		data[i] = r;
		data[i + 1] = g;
		data[i + 2] = b;
		data[i + 3] = 255;
	}
	return data;
}

function makeDummyPhoto(id: string): CapturedPhoto {
	return {
		id,
		src: `blob:dummy-${id}`,
		width: 800,
		height: 1000,
		capturedAt: 1,
	};
}

describe("gif-exporter", () => {
	it("computes deterministic frame sequences for Loop and Boomerang", () => {
		expect(buildGifFrameOrder(0, "loop")).toEqual([]);
		expect(buildGifFrameOrder(1, "boomerang")).toEqual([0]);
		expect(buildGifFrameOrder(2, "boomerang")).toEqual([0, 1]);
		expect(buildGifFrameOrder(4, "loop")).toEqual([0, 1, 2, 3]);
		expect(buildGifFrameOrder(4, "boomerang")).toEqual([0, 1, 2, 3, 2, 1]);
	});

	it("enables animated GIF export only when at least 2 photos are present", () => {
		expect(supportsAnimatedGif([null])).toBe(false);
		expect(supportsAnimatedGif([makeDummyPhoto("1")])).toBe(false);
		expect(supportsAnimatedGif([makeDummyPhoto("1"), null, null, null])).toBe(false);
		expect(supportsAnimatedGif([makeDummyPhoto("1"), makeDummyPhoto("2"), null, null])).toBe(true);
		expect(
			supportsAnimatedGif([
				makeDummyPhoto("1"),
				makeDummyPhoto("2"),
				makeDummyPhoto("3"),
				makeDummyPhoto("4"),
			]),
		).toBe(true);
	});

	it("maps pace presets to expected frame delays", () => {
		expect(getGifDelayMs("fast")).toBe(350);
		expect(getGifDelayMs("normal")).toBe(550);
		expect(getGifDelayMs("slow")).toBe(800);
	});

	it("encodes valid GIF89a bytes with gifenc and appends reverse frames in Boomerang mode", async () => {
		const frames = [
			makeSolidRgbaFrame(8, 8, 22, 163, 74),
			makeSolidRgbaFrame(8, 8, 203, 213, 225),
			makeSolidRgbaFrame(8, 8, 17, 23, 21),
			makeSolidRgbaFrame(8, 8, 34, 197, 94),
		];

		const loopBytes = await encodeRgbaFramesToGifBytes(frames, 8, 8, {
			mode: "loop",
			delayMs: 550,
		});
		const boomerangBytes = await encodeRgbaFramesToGifBytes(frames, 8, 8, {
			mode: "boomerang",
			delayMs: 550,
		});

		const loopHeader = String.fromCharCode(...loopBytes.slice(0, 6));
		const boomerangHeader = String.fromCharCode(...boomerangBytes.slice(0, 6));

		expect(loopHeader).toBe("GIF89a");
		expect(boomerangHeader).toBe("GIF89a");
		// Boomerang encodes 6 frames (0,1,2,3,2,1) vs Loop's 4 frames (0,1,2,3).
		expect(boomerangBytes.byteLength).toBeGreaterThan(loopBytes.byteLength);
	});

	it("respects AbortSignal before encoding", async () => {
		const controller = new AbortController();
		controller.abort();
		const frames = [makeSolidRgbaFrame(4, 4, 0, 0, 0)];

		await expect(
			encodeRgbaFramesToGifBytes(frames, 4, 4, {
				mode: "loop",
				delayMs: 550,
				signal: controller.signal,
			}),
		).rejects.toThrow("GIF encoding aborted");
	});
});
