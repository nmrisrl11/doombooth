import { describe, expect, it } from "vitest";
import { CORE_FILTERS, findFilterById } from "@/lib/filters";
import { svgToDataUrl } from "@/lib/svg-loader";
import { DOOMSDAY_THEME } from "@/themes/doomsday";

describe("doomsday theme pack", () => {
	it("provides 10 filters, 16 frames, and 46 original stickers", () => {
		expect(DOOMSDAY_THEME.filters).toHaveLength(10);
		expect(DOOMSDAY_THEME.frames).toHaveLength(16);
		expect(DOOMSDAY_THEME.stickers).toHaveLength(46);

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
			if (sticker.imageSrc) {
				expect(sticker.imageSrc.startsWith("/images/stickers/")).toBe(true);
			}
		}
	});

	it("resolves filters by id and falls back to the default filter", () => {
		expect(findFilterById("incursion-glitch", CORE_FILTERS).id).toBe("incursion-glitch");
		expect(findFilterById("unknown-filter", CORE_FILTERS).id).toBe("natural");
	});

	it("provides a valid Suit Up standee template with SVG cutout and normalized face opening", () => {
		const suit = DOOMSDAY_THEME.suitTemplate;
		expect(suit).toBeDefined();
		if (!suit) return;
		expect(suit.svg).toContain('xmlns="http://www.w3.org/2000/svg"');
		expect(suit.svg).toContain('viewBox="0 0 1080 1350"');
		expect(suit.faceOpening.cx).toBeGreaterThan(0);
		expect(suit.faceOpening.cx).toBeLessThan(1);
		expect(suit.faceOpening.cy).toBeGreaterThan(0);
		expect(suit.faceOpening.cy).toBeLessThan(1);
	});
});
