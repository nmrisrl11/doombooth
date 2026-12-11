import type { ExportFileExtension } from "@/config/app";
import type { GifMotionMode, GifPaceId } from "@/lib/gif-exporter";
import type { LayoutId, SuitBadgeMode } from "@/themes/types";

const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";
const FIRST_PARTY_CAPTURE_ENDPOINT = "/ph/capture";

export interface ExportAnalyticsMetadata {
	readonly layout?: LayoutId;
	readonly frameId?: string;
	readonly filterId?: string;
	readonly suitId?: string;
	readonly suitBadge?: SuitBadgeMode;
	readonly stickerCount?: number;
	readonly hasTicket?: boolean;
	readonly hasStamp?: boolean;
	readonly gifMode?: GifMotionMode;
	readonly gifPace?: GifPaceId;
}

export interface ExportAnalyticsEvent extends ExportAnalyticsMetadata {
	readonly method: "download" | "share";
	readonly format: ExportFileExtension;
}

export interface ExportMetadataSource {
	readonly layoutId: LayoutId;
	readonly frameId: string;
	readonly filterId: string;
	readonly showStamp?: boolean;
	readonly ticketStamp?: { readonly enabled: boolean };
	readonly suitId?: string;
	readonly suitBadge?: SuitBadgeMode;
	readonly stickers?: readonly unknown[];
}

type AnalyticsPropertyValue = string | number | boolean;

let cachedSessionId: string | null = null;

function getAnonymousSessionId(): string {
	if (cachedSessionId) {
		return cachedSessionId;
	}

	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
		cachedSessionId = `anon_${crypto.randomUUID()}`;
	} else {
		cachedSessionId = `anon_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
	}

	return cachedSessionId;
}

function detectStandalonePwa(): boolean {
	if (typeof window === "undefined") {
		return false;
	}

	const mediaStandalone =
		typeof window.matchMedia === "function" &&
		window.matchMedia("(display-mode: standalone)").matches;
	const iosStandalone =
		typeof navigator !== "undefined" &&
		Boolean((navigator as Navigator & { readonly standalone?: boolean }).standalone);

	return mediaStandalone || iosStandalone;
}

function resolvePostHogConfig(): { readonly apiKey: string; readonly endpoint: string } | null {
	const apiKey = import.meta.env.VITE_POSTHOG_KEY?.trim();
	if (!apiKey) {
		return null;
	}

	const rawHost = import.meta.env.VITE_POSTHOG_HOST?.trim() || DEFAULT_POSTHOG_HOST;
	const normalizedHost = rawHost.replace(/\/+$/, "");

	// Route US Cloud capture through our exact first-party `/ph/capture` proxy
	// (configured in `vercel.json` for production and `vite.config.ts` for local dev/preview)
	// to avoid trailing-slash rewrite 404s, CORS preflights, and third-party domain blocks.
	const endpoint =
		normalizedHost === DEFAULT_POSTHOG_HOST || normalizedHost === FIRST_PARTY_CAPTURE_ENDPOINT
			? FIRST_PARTY_CAPTURE_ENDPOINT
			: `${normalizedHost}/i/v0/e/`;

	return {
		apiKey,
		endpoint,
	};
}

function sendPostHogEvent(
	eventName: string,
	properties: Record<string, AnalyticsPropertyValue>,
): void {
	const config = resolvePostHogConfig();
	if (!config || typeof fetch !== "function") {
		return;
	}

	const host = typeof window !== "undefined" ? window.location.hostname : undefined;

	const payload = {
		api_key: config.apiKey,
		event: eventName,
		distinct_id: getAnonymousSessionId(),
		properties: {
			$process_person_profile: false,
			...properties,
			is_standalone_pwa: detectStandalonePwa(),
			...(host ? { host } : {}),
			...(import.meta.env.MODE ? { app_env: import.meta.env.MODE } : {}),
		},
	};

	void fetch(config.endpoint, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
		keepalive: true,
	}).catch(() => {
		// Never surface analytics network errors to the user.
	});
}

/**
 * Extracts normalized, privacy-safe export metadata from booth render params.
 * Keeps Suit Up mode and standard frame layouts cleanly separated.
 */
export function buildExportAnalyticsMetadata(
	source: ExportMetadataSource,
	gifOptions?: { readonly mode: GifMotionMode; readonly pace: GifPaceId },
): ExportAnalyticsMetadata {
	const isSuitMode = source.layoutId === "suit-4-5";

	return {
		layout: source.layoutId,
		filterId: source.filterId,
		...(isSuitMode
			? {
					...(source.suitId ? { suitId: source.suitId } : {}),
					...(source.suitBadge ? { suitBadge: source.suitBadge } : {}),
				}
			: {
					frameId: source.frameId,
					stickerCount: source.stickers?.length ?? 0,
					hasTicket: Boolean(source.ticketStamp?.enabled),
					hasStamp: Boolean(source.showStamp),
				}),
		...(gifOptions ? { gifMode: gifOptions.mode, gifPace: gifOptions.pace } : {}),
	};
}

/**
 * Records an anonymous aggregate export event via PostHog (0 KB SDK-less HTTP capture).
 * Pageviews stay on Vercel Web Analytics (`<Analytics />` in `src/main.tsx`) so Hobby
 * pageview quota is never spent on custom events. Never includes photo data, cookies,
 * or personal information, and safely no-ops if unavailable or blocked.
 */
export function trackBoothExport(event: ExportAnalyticsEvent): void {
	const properties: Record<string, AnalyticsPropertyValue> = {
		method: event.method,
		format: event.format,
		...(event.layout ? { layout: event.layout } : {}),
		...(event.frameId ? { frameId: event.frameId } : {}),
		...(event.filterId ? { filterId: event.filterId } : {}),
		...(event.suitId ? { suitId: event.suitId } : {}),
		...(event.suitBadge ? { suitBadge: event.suitBadge } : {}),
		...(typeof event.stickerCount === "number" ? { stickerCount: event.stickerCount } : {}),
		...(typeof event.hasTicket === "boolean" ? { hasTicket: event.hasTicket } : {}),
		...(typeof event.hasStamp === "boolean" ? { hasStamp: event.hasStamp } : {}),
		...(event.gifMode ? { gifMode: event.gifMode } : {}),
		...(event.gifPace ? { gifPace: event.gifPace } : {}),
	};

	try {
		sendPostHogEvent("booth_export", properties);
	} catch {
		// Never interrupt download or share UX on PostHog failure.
	}
}
