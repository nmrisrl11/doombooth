import { describe, expect, it } from "vitest";
import { ASSET_VERSIONS } from "@/lib/asset-versions";
import { getR2AssetKey, resolveAssetUrl } from "@/lib/assets";

describe("R2 asset URL resolution", () => {
	it("extracts R2 keys only for managed tiers (frames, stickers, suits)", () => {
		expect(getR2AssetKey("/images/frames/imax-backdrop.webp")).toBe("frames/imax-backdrop.webp");
		expect(getR2AssetKey("/images/stickers/monarch-mask.webp")).toBe("stickers/monarch-mask.webp");
		expect(getR2AssetKey("/images/suits/monarch-suit.webp")).toBe("suits/monarch-suit.webp");

		// Local landing assets & non-R2 URLs must stay local / untouched
		expect(getR2AssetKey("/images/hero-backdrop.webp")).toBeNull();
		expect(getR2AssetKey("/images/sample-portrait.webp")).toBeNull();
		expect(getR2AssetKey("/icons/icon-192.png")).toBeNull();
		expect(getR2AssetKey("data:image/svg+xml;utf8,<svg/>")).toBeNull();
		expect(getR2AssetKey("https://example.com/custom.webp")).toBeNull();
	});

	it("resolves managed assets to the R2 origin with ?v=<hash> when configured", () => {
		const hash = ASSET_VERSIONS["frames/imax-backdrop.webp"];
		expect(hash).toMatch(/^[a-f0-9]{8}$/);

		expect(
			resolveAssetUrl("/images/frames/imax-backdrop.webp", "https://pub-demo123.r2.dev/"),
		).toBe(`https://pub-demo123.r2.dev/frames/imax-backdrop.webp?v=${hash}`);
	});

	it("falls back to local /images/* with ?v=<hash> when R2 origin is empty", () => {
		const hash = ASSET_VERSIONS["suits/monarch-suit.webp"];
		expect(hash).toMatch(/^[a-f0-9]{8}$/);

		expect(resolveAssetUrl("/images/suits/monarch-suit.webp", "")).toBe(
			`/images/suits/monarch-suit.webp?v=${hash}`,
		);
	});

	it("keeps local landing images on same-origin even when R2 origin is set", () => {
		expect(resolveAssetUrl("/images/hero-backdrop.webp", "https://pub-demo123.r2.dev")).toBe(
			"/images/hero-backdrop.webp",
		);
		expect(resolveAssetUrl("/images/sample-portrait.webp", "https://pub-demo123.r2.dev")).toBe(
			"/images/sample-portrait.webp",
		);
	});

	it("has a valid 8-char SHA-256 version hash for all 60 R2-managed assets", () => {
		const entries = Object.entries(ASSET_VERSIONS);
		expect(entries.length).toBe(60);
		for (const [key, hash] of entries) {
			expect(key).toMatch(/^(frames|stickers|suits)\/[a-z0-9-]+\.webp$/);
			expect(hash).toMatch(/^[a-f0-9]{8}$/);
		}
	});
});
