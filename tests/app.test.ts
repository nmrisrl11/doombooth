import { describe, expect, it } from "vitest";
import { APP_CONFIG, DEFAULT_ENTRY_STEP, formatExportFilename } from "@/config/app";
import { cn } from "@/lib/utils";

describe("app scaffold", () => {
	it("exposes expected brand metadata and entry step", () => {
		expect(APP_CONFIG.name).toBe("DOOMBOOTH");
		expect(DEFAULT_ENTRY_STEP).toBe("hero");
	});

	it("formats export filenames deterministically", () => {
		const sampleDate = new Date(2026, 11, 18, 19, 5);
		expect(formatExportFilename("doombooth", sampleDate)).toBe("doombooth-20261218-1905.png");
		expect(formatExportFilename("doombooth", sampleDate, "gif")).toBe(
			"doombooth-20261218-1905.gif",
		);
	});

	it("merges Tailwind classes cleanly with cn()", () => {
		expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
	});
});
