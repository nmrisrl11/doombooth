import { afterEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({
	mockTrack: vi.fn(),
}));

vi.mock("@vercel/analytics", () => ({
	track: mockTrack,
}));

import { buildExportAnalyticsMetadata, trackBoothExport } from "@/lib/analytics";

describe("buildExportAnalyticsMetadata", () => {
	it("extracts frame, filter, sticker, stamp, ticket, and GIF metadata for standard layouts", () => {
		expect(
			buildExportAnalyticsMetadata(
				{
					layoutId: "strip-4",
					frameId: "latveria-dossier",
					filterId: "emerald",
					showStamp: true,
					ticketStamp: { enabled: true },
					stickers: [{ id: "s1" }, { id: "s2" }],
				},
				{ mode: "boomerang", pace: "fast" },
			),
		).toEqual({
			layout: "strip-4",
			frameId: "latveria-dossier",
			filterId: "emerald",
			stickerCount: 2,
			hasTicket: true,
			hasStamp: true,
			gifMode: "boomerang",
			gifPace: "fast",
		});
	});

	it("extracts suit metadata and omits frame/sticker fields in Suit Up mode", () => {
		expect(
			buildExportAnalyticsMetadata({
				layoutId: "suit-4-5",
				frameId: "latveria-dossier",
				filterId: "natural",
				suitId: "armored-emerald-cloak",
				suitBadge: "title",
				showStamp: true,
				ticketStamp: { enabled: true },
				stickers: [{ id: "s1" }],
			}),
		).toEqual({
			layout: "suit-4-5",
			filterId: "natural",
			suitId: "armored-emerald-cloak",
			suitBadge: "title",
		});
	});
});

describe("trackBoothExport", () => {
	afterEach(() => {
		mockTrack.mockReset();
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	it("tracks download and share events via Vercel Analytics and skips PostHog when key is unset", () => {
		const mockFetch = vi.fn(() => Promise.resolve(new Response(null, { status: 200 })));
		vi.stubEnv("VITE_POSTHOG_KEY", "");
		vi.stubGlobal("fetch", mockFetch);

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
		expect(mockFetch).not.toHaveBeenCalled();
	});

	it("sends anonymous keepalive HTTP capture events to PostHog when VITE_POSTHOG_KEY is set", () => {
		const mockFetch = vi.fn(() => Promise.resolve(new Response(null, { status: 200 })));
		vi.stubEnv("VITE_POSTHOG_KEY", "phc_test_key_123");
		vi.stubEnv("VITE_POSTHOG_HOST", "https://eu.i.posthog.com/");
		vi.stubGlobal("fetch", mockFetch);

		trackBoothExport({
			method: "download",
			format: "png",
			layout: "suit-4-5",
			filterId: "emerald",
			suitId: "sovereign-white-cloak",
			suitBadge: "emblem",
		});

		expect(mockFetch).toHaveBeenCalledTimes(1);
		const [endpoint, init] = mockFetch.mock.calls[0] as unknown as [string, RequestInit];
		expect(endpoint).toBe("https://eu.i.posthog.com/i/v0/e/");
		expect(init.method).toBe("POST");
		expect(init.keepalive).toBe(true);
		expect(init.headers).toEqual({ "Content-Type": "application/json" });

		const body = JSON.parse(String(init.body)) as {
			api_key: string;
			event: string;
			distinct_id: string;
			properties: Record<string, unknown>;
		};
		expect(body.api_key).toBe("phc_test_key_123");
		expect(body.event).toBe("booth_export");
		expect(body.distinct_id).toMatch(/^anon_/);
		expect(body.properties).toMatchObject({
			$process_person_profile: false,
			method: "download",
			format: "png",
			layout: "suit-4-5",
			filterId: "emerald",
			suitId: "sovereign-white-cloak",
			suitBadge: "emblem",
			is_standalone_pwa: false,
		});
	});

	it("never throws when Vercel Analytics or PostHog fetch fails", () => {
		mockTrack.mockImplementationOnce(() => {
			throw new Error("Blocked by privacy extension");
		});
		const mockFetch = vi.fn(() => Promise.reject(new Error("Offline")));
		vi.stubEnv("VITE_POSTHOG_KEY", "phc_test_key_123");
		vi.stubGlobal("fetch", mockFetch);

		expect(() => trackBoothExport({ method: "download", format: "png" })).not.toThrow();
		expect(mockTrack).toHaveBeenCalledWith("booth_export", {
			method: "download",
			format: "png",
		});
		expect(mockFetch).toHaveBeenCalledTimes(1);
	});
});
