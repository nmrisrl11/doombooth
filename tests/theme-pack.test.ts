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
				expect(sticker.imageSrc).toMatch(
					/^(?:\/images|https?:\/\/[^/]+)\/stickers\/[a-z0-9-]+\.webp(?:\?v=[a-f0-9]{8})?$/,
				);
			}
		}
	});

	it("resolves filters by id and falls back to the default filter", () => {
		expect(findFilterById("incursion-glitch", CORE_FILTERS).id).toBe("incursion-glitch");
		expect(findFilterById("unknown-filter", CORE_FILTERS).id).toBe("natural");
	});

	it("provides valid Suit Up standee templates with unique IDs and normalized face openings", () => {
		const suit = DOOMSDAY_THEME.suitTemplate;
		const suits = DOOMSDAY_THEME.suitTemplates ?? [];
		expect(suit).toBeDefined();
		expect(suits.length).toBeGreaterThanOrEqual(2);

		const suitIds = new Set(suits.map((item) => item.id));
		expect(suitIds.size).toBe(suits.length);

		for (const item of suits) {
			expect(item.svg).toContain('xmlns="http://www.w3.org/2000/svg"');
			expect(item.svg).toContain('viewBox="0 0 1080 1350"');
			expect(item.faceOpening.cx).toBeGreaterThan(0);
			expect(item.faceOpening.cx).toBeLessThan(1);
			expect(item.faceOpening.cy).toBeGreaterThan(0);
			expect(item.faceOpening.cy).toBeLessThan(1);
			if (item.imageSrc) {
				expect(item.imageSrc).toMatch(
					/^(?:\/images|https?:\/\/[^/]+)\/suits\/[a-z0-9-]+\.webp(?:\?v=[a-f0-9]{8})?$/,
				);
			}
		}
	});
});
