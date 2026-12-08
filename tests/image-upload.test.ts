import { afterEach, describe, expect, it, vi } from "vitest";
import { filesToCapturedPhotos } from "@/lib/image-upload";

describe("filesToCapturedPhotos", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("filters non-image files, caps at maxCount, and decodes dimensions", async () => {
		let urlCounter = 0;
		vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:test/${++urlCounter}`);

		class MockImage {
			decoding = "";
			naturalWidth = 1200;
			naturalHeight = 900;
			onload: (() => void) | null = null;
			onerror: (() => void) | null = null;
			set src(_value: string) {
				queueMicrotask(() => this.onload?.());
			}
		}
		vi.stubGlobal("Image", MockImage);

		const files = [
			new File(["text"], "notes.txt", { type: "text/plain" }),
			new File(["img1"], "a.png", { type: "image/png" }),
			new File(["img2"], "b.jpg", { type: "image/jpeg" }),
			new File(["img3"], "c.webp", { type: "image/webp" }),
		];

		const photos = await filesToCapturedPhotos(files, 2);
		expect(photos).toHaveLength(2);
		expect(photos[0]).toMatchObject({
			src: "blob:test/1",
			width: 1200,
			height: 900,
			isObjectUrl: true,
		});
		expect(photos[1].src).toBe("blob:test/2");
	});

	it("revokes object URLs when an image fails to decode", async () => {
		vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test/corrupt");
		const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

		class FailingImage {
			decoding = "";
			onload: (() => void) | null = null;
			onerror: (() => void) | null = null;
			set src(_value: string) {
				queueMicrotask(() => this.onerror?.());
			}
		}
		vi.stubGlobal("Image", FailingImage);

		const photos = await filesToCapturedPhotos(
			[new File(["bad"], "bad.png", { type: "image/png" })],
			1,
		);
		expect(photos).toHaveLength(0);
		expect(revokeSpy).toHaveBeenCalledWith("blob:test/corrupt");
	});
});
