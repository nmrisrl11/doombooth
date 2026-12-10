import { describe, expect, it, vi } from "vitest";
import { CORE_FILTERS, DEFAULT_FILTER_ID, findFilterById } from "@/lib/filters";
import type { Rect } from "@/themes/types";

function createMockGradient() {
	return { addColorStop: vi.fn() };
}

function createMockCanvas2D(options?: {
	throwOnGetImageData?: boolean;
	pixelData?: Uint8ClampedArray;
}) {
	const width = 40;
	const height = 20;
	const data = options?.pixelData ?? new Uint8ClampedArray(width * height * 4);
	const imageData = { data, width, height };

	const ctx = {
		save: vi.fn(),
		restore: vi.fn(),
		beginPath: vi.fn(),
		arc: vi.fn(),
		fill: vi.fn(),
		fillRect: vi.fn(),
		createLinearGradient: vi.fn(() => createMockGradient()),
		createRadialGradient: vi.fn(() => createMockGradient()),
		getImageData: vi.fn(() => {
			if (options?.throwOnGetImageData) {
				throw new Error("SecurityError: tainted canvas");
			}
			return imageData;
		}),
		putImageData: vi.fn(),
		globalCompositeOperation: "source-over",
		fillStyle: "",
	};

	return {
		ctx: ctx as unknown as CanvasRenderingContext2D,
		spies: ctx,
		imageData,
	};
}

describe("CORE_FILTERS", () => {
	it("registers 10 unique filters with Natural as default", () => {
		expect(CORE_FILTERS).toHaveLength(10);
		expect(DEFAULT_FILTER_ID).toBe("natural");

		const ids = new Set(CORE_FILTERS.map((f) => f.id));
		expect(ids.size).toBe(CORE_FILTERS.length);

		for (const filter of CORE_FILTERS) {
			expect(filter.name.trim().length).toBeGreaterThan(0);
			expect(filter.cssFilter.trim().length).toBeGreaterThan(0);
			expect(filter.swatchGradient).toContain("linear-gradient");
		}
	});

	it("resolves known filters and falls back to the default filter", () => {
		expect(findFilterById("halftone-ink").id).toBe("halftone-ink");
		expect(findFilterById("does-not-exist").id).toBe(DEFAULT_FILTER_ID);
	});

	it("runs every filter's applyToSlot routine cleanly on a Canvas 2D context", () => {
		const rect: Rect = { x: 10, y: 10, width: 40, height: 20 };

		for (const filter of CORE_FILTERS) {
			if (!filter.applyToSlot) continue;
			const { ctx, spies } = createMockCanvas2D();
			expect(() => filter.applyToSlot?.(ctx, rect)).not.toThrow();
			expect(spies.save).toHaveBeenCalled();
			expect(spies.restore).toHaveBeenCalled();
		}
	});

	it("shifts red/blue channels horizontally in Incursion Glitch", () => {
		const width = 40;
		const height = 20;
		const pixels = new Uint8ClampedArray(width * height * 4);
		// Paint a bright red pixel at (col=2, row=0) and bright blue pixel at (col=6, row=0)
		pixels[2 * 4] = 255; // R at col 2
		pixels[6 * 4 + 2] = 200; // B at col 6

		const { ctx, spies, imageData } = createMockCanvas2D({ pixelData: pixels });
		const glitch = findFilterById("incursion-glitch");
		glitch.applyToSlot?.(ctx, { x: 0, y: 0, width, height });

		expect(spies.getImageData).toHaveBeenCalledWith(0, 0, width, height);
		expect(spies.putImageData).toHaveBeenCalledWith(imageData, 0, 0);
		// shift = max(2, round(40 * 0.007)) = 2 -> col 4 reads red from col 2 and blue from col 6
		expect(imageData.data[4 * 4]).toBe(255);
		expect(imageData.data[4 * 4 + 2]).toBe(200);
	});

	it("falls back gracefully in Incursion Glitch when getImageData throws", () => {
		const { ctx, spies } = createMockCanvas2D({ throwOnGetImageData: true });
		const glitch = findFilterById("incursion-glitch");

		expect(() => glitch.applyToSlot?.(ctx, { x: 0, y: 0, width: 40, height: 20 })).not.toThrow();
		expect(spies.putImageData).not.toHaveBeenCalled();
		// Still draws scanlines + vignette after catching the tainted-canvas error
		expect(spies.fillRect).toHaveBeenCalled();
	});
});
