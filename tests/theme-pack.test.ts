import { describe, expect, it } from "vitest";
import { CORE_FILTERS, findFilterById } from "@/lib/filters";
import { svgToDataUrl } from "@/lib/svg-loader";
import { DOOMSDAY_THEME } from "@/themes/doomsday";

describe("doomsday theme pack", () => {
	it("provides 5 filters, 5 frames, and at least 15 original SVG stickers", () => {
		expect(DOOMSDAY_THEME.filters).toHaveLength(5);
		expect(DOOMSDAY_THEME.frames).toHaveLength(5);
		expect(DOOMSDAY_THEME.stickers.length).toBeGreaterThanOrEqual(15);

		const categories = new Set(DOOMSDAY_THEME.stickers.map((s) => s.category));
		expect(categories).toEqual(new Set(["masks", "arcane", "stamps"]));
	});

	it("ensures all frame, filter, and sticker IDs are unique", () => {
		const frameIds = new Set(DOOMSDAY_THEME.frames.map((f) => f.id));
		const filterIds = new Set(DOOMSDAY_THEME.filters.map((f) => f.id));
		const stickerIds = new Set(DOOMSDAY_THEME.stickers.map((s) => s.id));

		expect(frameIds.size).toBe(DOOMSDAY_THEME.frames.length);
		expect(filterIds.size).toBe(DOOMSDAY_THEME.filters.length);
		expect(stickerIds.size).toBe(DOOMSDAY_THEME.stickers.length);
	});

	it("ships valid self-contained SVG strings for every sticker", () => {
		for (const sticker of DOOMSDAY_THEME.stickers) {
			expect(sticker.aspectRatio).toBeGreaterThan(0);
			expect(sticker.defaultScale).toBeGreaterThan(0);
			expect(sticker.defaultScale).toBeLessThanOrEqual(1);
			expect(sticker.svg).toContain('xmlns="http://www.w3.org/2000/svg"');
			expect(sticker.svg).toContain("viewBox=");

			const dataUrl = svgToDataUrl(sticker.svg);
			expect(dataUrl.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
		}
	});

	it("resolves filters by id and falls back to the default filter", () => {
		expect(findFilterById("incursion-glitch", CORE_FILTERS).id).toBe("incursion-glitch");
		expect(findFilterById("unknown-filter", CORE_FILTERS).id).toBe("natural");
	});
});
