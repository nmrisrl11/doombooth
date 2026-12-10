export type EntryStep = "hero" | "capture";

/**
 * Switch to "capture" to enable Direct-to-Booth mode on `/`.
 */
export const DEFAULT_ENTRY_STEP: EntryStep = "hero";

export const APP_CONFIG = {
	name: "DOOMBOOTH",
	tagline: "Step into the Incursion.",
	privacyNote: "100% local in your browser · Photos never leave your device.",
	disclaimer:
		"Unofficial fan-made photobooth inspired by Doomsday. Not affiliated with or endorsed by Marvel Studios or Disney.",
	maxStickers: 24,
	maxTitleLength: 28,
	maxStampLength: 48,
} as const;

export const STICKER_BOUNDS = {
	minPos: 0.02,
	maxPos: 0.98,
	minScale: 0.06,
	maxScale: 0.9,
} as const;

export const TICKET_FORMATS = ["IMAX", "DOLBY", "3D", "SCREENX", "2D"] as const;

export const TICKET_LIMITS = {
	maxDateLength: 12,
	maxRowLength: 4,
	maxSeatLength: 4,
	maxTheaterLength: 18,
} as const;

export type ExportFileExtension = "png" | "gif";

export function formatExportFilename(
	prefix = "doombooth",
	date = new Date(),
	extension: ExportFileExtension = "png",
): string {
	const pad = (value: number): string => String(value).padStart(2, "0");
	const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
	return `${prefix}-${stamp}.${extension}`;
}
