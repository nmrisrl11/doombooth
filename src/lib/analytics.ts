import { track } from "@vercel/analytics";
import type { ExportFileExtension } from "@/config/app";
import type { LayoutId } from "@/themes/types";

export interface ExportAnalyticsEvent {
	readonly method: "download" | "share";
	readonly format: ExportFileExtension;
	readonly layout?: LayoutId;
}

/**
 * Records an anonymous aggregate export event via Vercel Web Analytics.
 * Never includes photo data or personal information, and safely no-ops if unavailable.
 */
export function trackBoothExport({ method, format, layout }: ExportAnalyticsEvent): void {
	try {
		track("booth_export", {
			method,
			format,
			...(layout ? { layout } : {}),
		});
	} catch {
		// Never interrupt download or share UX on analytics failure.
	}
}
