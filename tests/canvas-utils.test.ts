import { afterEach, describe, expect, it, vi } from "vitest";
import { drawBottomWatermark, loadDecodedImage, traceRoundedRect } from "@/lib/canvas-utils";
import { getLayoutPreset } from "@/lib/layouts";
import { loadSvgImage, svgToDataUrl } from "@/lib/svg-loader";

function createPathContext() {
	const ctx = {
		beginPath: vi.fn(),
		rect: vi.fn(),
		moveTo: vi.fn(),
		lineTo: vi.fn(),
		quadraticCurveTo: vi.fn(),
		closePath: vi.fn(),
		save: vi.fn(),
		restore: vi.fn(),
		fillText: vi.fn(),
		textAlign: "left",
		textBaseline: "alphabetic",
		shadowColor: "",
		shadowBlur: 0,
		shadowOffsetY: 0,
		fillStyle: "",
		font: "",
	};
	return { ctx: ctx as unknown as CanvasRenderingContext2D, spies: ctx };
}

describe("traceRoundedRect", () => {
	it("uses a plain rect path when radius is 0", () => {
		const { ctx, spies } = createPathContext();
		traceRoundedRect(ctx, { x: 10, y: 20, width: 100, height: 50, radius: 0 });

		expect(spies.beginPath).toHaveBeenCalledOnce();
		expect(spies.rect).toHaveBeenCalledWith(10, 20, 100, 50);
		expect(spies.quadraticCurveTo).not.toHaveBeenCalled();
	});

	it("clamps corner radius to half of the shortest side and honors radiusOverride", () => {
		const { ctx, spies } = createPathContext();
		traceRoundedRect(ctx, { x: 0, y: 0, width: 40, height: 20, radius: 99 });

		// Clamped radius = min(99, 20, 10) = 10
		expect(spies.moveTo).toHaveBeenCalledWith(10, 0);
		expect(spies.quadraticCurveTo).toHaveBeenCalledTimes(4);
		expect(spies.closePath).toHaveBeenCalledOnce();

		const override = createPathContext();
		traceRoundedRect(override.ctx, { x: 0, y: 0, width: 40, height: 20, radius: 12 }, 0);
		expect(override.spies.rect).toHaveBeenCalledWith(0, 0, 40, 20);
	});
});

describe("drawBottomWatermark", () => {
	it("skips drawing when watermark text is empty", () => {
		const { ctx, spies } = createPathContext();
		drawBottomWatermark(ctx, getLayoutPreset("poster-4-5"), "");
		expect(spies.fillText).not.toHaveBeenCalled();
	});

	it("draws centered watermark text below footerRect", () => {
		const { ctx, spies } = createPathContext();
		const layout = getLayoutPreset("strip-4");
		drawBottomWatermark(ctx, layout, "DOOMBOOTH · doombooth.vercel.app");

		expect(spies.save).toHaveBeenCalledOnce();
		expect(spies.restore).toHaveBeenCalledOnce();
		expect(spies.fillText).toHaveBeenCalledOnce();
		const [text, x, y] = spies.fillText.mock.calls[0] as [string, number, number];
		expect(text).toBe("DOOMBOOTH · doombooth.vercel.app");
		expect(x).toBe(layout.width / 2);
		expect(y).toBeGreaterThan(layout.footerRect.y + layout.footerRect.height);
	});
});

describe("loadDecodedImage & svg-loader", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("sets crossOrigin='anonymous' for remote/relative URLs but not data: or blob: URLs", async () => {
		const created: Array<{ src: string; crossOrigin: string | null }> = [];

		class FakeImage {
			decoding = "";
			crossOrigin: string | null = null;
			onload: (() => void) | null = null;
			onerror: (() => void) | null = null;
			decode = vi.fn().mockResolvedValue(undefined);
			private _src = "";

			set src(value: string) {
				this._src = value;
				created.push({ src: value, crossOrigin: this.crossOrigin });
				queueMicrotask(() => this.onload?.());
			}
			get src() {
				return this._src;
			}
		}

		vi.stubGlobal("Image", FakeImage);

		await loadDecodedImage(
			"https://doombooth-assets.nmrisrl.dev/frames/imax-backdrop.webp?v=12345678",
		);
		await loadDecodedImage("/images/hero-backdrop.webp");
		await loadDecodedImage("data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E");
		await loadDecodedImage("blob:https://doombooth.local/photo-1");

		expect(created[0].crossOrigin).toBe("anonymous");
		expect(created[1].crossOrigin).toBe("anonymous");
		expect(created[2].crossOrigin).toBeNull();
		expect(created[3].crossOrigin).toBeNull();
	});

	it("encodes SVGs to UTF-8 data URLs and deduplicates/evicts cache on failure", async () => {
		const encoded = svgToDataUrl('  <svg xmlns="http://www.w3.org/2000/svg"></svg>  ');
		expect(encoded.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
		expect(decodeURIComponent(encoded.split(",")[1])).toBe(
			'<svg xmlns="http://www.w3.org/2000/svg"></svg>',
		);

		let attempts = 0;
		class FlakyImage {
			decoding = "";
			crossOrigin: string | null = null;
			onload: (() => void) | null = null;
			onerror: (() => void) | null = null;
			decode = vi.fn().mockResolvedValue(undefined);

			set src(_value: string) {
				attempts++;
				if (attempts === 1) {
					queueMicrotask(() => this.onerror?.());
				} else {
					queueMicrotask(() => this.onload?.());
				}
			}
		}

		vi.stubGlobal("Image", FlakyImage);

		// First attempt fails and must evict from cache
		await expect(loadSvgImage("flaky-key", "<svg/>")).rejects.toThrow("Failed to load SVG asset");
		// Second attempt succeeds and caches the resolved image
		const img1 = await loadSvgImage("flaky-key", "<svg/>");
		const img2 = await loadSvgImage("flaky-key", "<svg/>");
		expect(img1).toBe(img2);
		expect(attempts).toBe(2);
	});
});
