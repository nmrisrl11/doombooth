import { describe, expect, it } from "vitest";
import {
	getInitialBoothStep,
	getStepDocumentTitle,
	normalizePathname,
	parseStepFromPathname,
	resolveAccessibleStep,
	stepToPathname,
} from "@/lib/routing";

describe("routing", () => {
	it("normalizes pathnames consistently", () => {
		expect(normalizePathname("/")).toBe("/");
		expect(normalizePathname("")).toBe("/");
		expect(normalizePathname("/capture/")).toBe("/capture");
		expect(normalizePathname("///STUDIO///")).toBe("/studio");
		expect(normalizePathname("capture")).toBe("/capture");
	});

	it("parses known and unknown pathnames for both entry modes", () => {
		expect(parseStepFromPathname("/", "hero")).toBe("hero");
		expect(parseStepFromPathname("/capture", "hero")).toBe("capture");
		expect(parseStepFromPathname("/STUDIO/", "hero")).toBe("studio");
		expect(parseStepFromPathname("/unknown/path", "hero")).toBe("hero");

		// Direct-to-Booth mode (`DEFAULT_ENTRY_STEP = "capture"`)
		expect(parseStepFromPathname("/", "capture")).toBe("capture");
		expect(parseStepFromPathname("/capture", "capture")).toBe("capture");
		expect(parseStepFromPathname("/unknown", "capture")).toBe("capture");
	});

	it("guards studio access when photo slots are incomplete", () => {
		expect(resolveAccessibleStep("hero", false)).toBe("hero");
		expect(resolveAccessibleStep("capture", false)).toBe("capture");
		expect(resolveAccessibleStep("studio", false)).toBe("capture");
		expect(resolveAccessibleStep("studio", true)).toBe("studio");
	});

	it("maps steps back to canonical pathnames", () => {
		expect(stepToPathname("hero", "hero")).toBe("/");
		expect(stepToPathname("capture", "hero")).toBe("/capture");
		expect(stepToPathname("studio", "hero")).toBe("/studio");

		expect(stepToPathname("hero", "capture")).toBe("/");
		expect(stepToPathname("capture", "capture")).toBe("/");
		expect(stepToPathname("studio", "capture")).toBe("/studio");
	});

	it("returns distinct document titles per step and safe SSR/Node initial step", () => {
		const heroTitle = getStepDocumentTitle("hero");
		const captureTitle = getStepDocumentTitle("capture");
		const studioTitle = getStepDocumentTitle("studio");

		expect(new Set([heroTitle, captureTitle, studioTitle]).size).toBe(3);
		expect(getInitialBoothStep("hero")).toBe("hero");
		expect(getInitialBoothStep("capture")).toBe("capture");
	});
});
