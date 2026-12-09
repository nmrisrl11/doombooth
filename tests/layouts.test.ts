import { describe, expect, it } from "vitest";
import {
	clamp,
	computeCoverCrop,
	computeStickerCanvasGeometry,
	getLayoutPreset,
	isRectWithinBounds,
	LAYOUT_PRESETS,
} from "@/lib/layouts";
import type { Rect } from "@/themes/types";

function rectsOverlap(a: Rect, b: Rect): boolean {
	return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

describe("layout presets", () => {
	it("defines exact target export dimensions for all five layouts", () => {
		expect(getLayoutPreset("strip-4")).toMatchObject({
			width: 600,
			height: 1800,
			slotCount: 4,
		});
		expect(getLayoutPreset("story-9-16")).toMatchObject({
			width: 1080,
			height: 1920,
			slotCount: 1,
		});
		expect(getLayoutPreset("poster-4-5")).toMatchObject({
			width: 1080,
			height: 1350,
			slotCount: 1,
		});
		expect(getLayoutPreset("grid-2-2")).toMatchObject({
			width: 1080,
			height: 1080,
			slotCount: 4,
		});
		expect(getLayoutPreset("suit-4-5")).toMatchObject({
			width: 1080,
			height: 1350,
			slotCount: 1,
		});
	});

	it("keeps all slots and footer rects inside canvas bounds with zero overlap", () => {
		for (const preset of LAYOUT_PRESETS) {
			expect(preset.slots).toHaveLength(preset.slotCount);
			expect(isRectWithinBounds(preset.footerRect, preset.width, preset.height)).toBe(true);

			for (let i = 0; i < preset.slots.length; i++) {
				const slot = preset.slots[i];
				expect(isRectWithinBounds(slot, preset.width, preset.height)).toBe(true);
				expect(rectsOverlap(slot, preset.footerRect)).toBe(false);

				for (let j = i + 1; j < preset.slots.length; j++) {
					expect(rectsOverlap(slot, preset.slots[j])).toBe(false);
				}
			}
		}
	});

	it("reserves Story 9:16 platform safe zones (top ~14%, bottom ~20%)", () => {
		const story = getLayoutPreset("story-9-16");
		expect(story.safeZones.top / story.height).toBeCloseTo(0.14, 2);
		expect(story.safeZones.bottom / story.height).toBeCloseTo(0.2, 2);
	});
});

describe("computeCoverCrop", () => {
	it("crops horizontally when source is wider than destination", () => {
		const crop = computeCoverCrop(1920, 1080, 1000, 1000);
		expect(crop).toEqual({ sx: 420, sy: 0, sWidth: 1080, sHeight: 1080 });
	});

	it("crops vertically when source is taller than destination", () => {
		const crop = computeCoverCrop(1080, 1920, 1080, 1080);
		expect(crop).toEqual({ sx: 0, sy: 420, sWidth: 1080, sHeight: 1080 });
	});

	it("returns full frame when aspect ratios match", () => {
		const crop = computeCoverCrop(1200, 900, 400, 300);
		expect(crop).toEqual({ sx: 0, sy: 0, sWidth: 1200, sHeight: 900 });
	});

	it("guards against zero or negative dimensions", () => {
		expect(computeCoverCrop(0, 100, 400, 300)).toEqual({
			sx: 0,
			sy: 0,
			sWidth: 0,
			sHeight: 100,
		});
	});
});

describe("computeStickerCanvasGeometry & clamp", () => {
	it("maps normalized sticker coordinates to exact canvas pixel geometry", () => {
		const geom = computeStickerCanvasGeometry({ x: 0.5, y: 0.25, scale: 0.2 }, 2, 1000, 2000);
		expect(geom).toEqual({
			cx: 500,
			cy: 500,
			width: 200,
			height: 100,
		});
	});

	it("clamps numbers to inclusive bounds", () => {
		expect(clamp(-5, 0, 10)).toBe(0);
		expect(clamp(15, 0, 10)).toBe(10);
		expect(clamp(4, 0, 10)).toBe(4);
	});
});
