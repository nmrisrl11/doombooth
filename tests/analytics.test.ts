import { afterEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({
	mockTrack: vi.fn(),
}));

vi.mock("@vercel/analytics", () => ({
	track: mockTrack,
}));

import { trackBoothExport } from "@/lib/analytics";

describe("trackBoothExport", () => {
	afterEach(() => {
		mockTrack.mockReset();
	});

	it("tracks download and share events with format and layout metadata", () => {
		trackBoothExport({ method: "download", format: "png", layout: "strip-4" });
		trackBoothExport({ method: "share", format: "gif", layout: "grid-2-2" });

		expect(mockTrack).toHaveBeenNthCalledWith(1, "booth_export", {
			method: "download",
			format: "png",
			layout: "strip-4",
		});
		expect(mockTrack).toHaveBeenNthCalledWith(2, "booth_export", {
			method: "share",
			format: "gif",
			layout: "grid-2-2",
		});
	});

	it("omits undefined layout and never throws when analytics fails", () => {
		mockTrack.mockImplementationOnce(() => {
			throw new Error("Blocked by privacy extension");
		});

		expect(() => trackBoothExport({ method: "download", format: "png" })).not.toThrow();
		expect(mockTrack).toHaveBeenCalledWith("booth_export", {
			method: "download",
			format: "png",
		});
	});
});
