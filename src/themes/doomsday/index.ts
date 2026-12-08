import { CORE_FILTERS, DEFAULT_FILTER_ID } from "@/lib/filters";
import { DOOMSDAY_FRAMES } from "@/themes/doomsday/frames";
import { DOOMSDAY_STICKERS } from "@/themes/doomsday/stickers";
import type { StampPreset, ThemePack, ThemePalette } from "@/themes/types";

export const DOOMSDAY_PALETTE: ThemePalette = {
	background: "#070a09",
	surface: "#111715",
	surfaceElevated: "#1b2421",
	foreground: "#f8fafc",
	muted: "#94a3b8",
	primary: "#16a34a",
	primaryHover: "#22c55e",
	accentGlow: "#4ade80",
	accentSilver: "#cbd5e1",
	danger: "#ef4444",
};

export const DOOMSDAY_STAMPS: readonly StampPreset[] = [
	{ id: "dec-2026", label: "DEC 2026", text: "DEC 2026 · EARTH-616" },
	{ id: "opening-weekend", label: "Opening Weekend", text: "OPENING WEEKEND · DEC 2026" },
	{ id: "earth-616", label: "EARTH-616", text: "TIMELINE // EARTH-616" },
	{ id: "incursion", label: "Incursion", text: "INCURSION DETECTED" },
];

export const DOOMSDAY_THEME: ThemePack = {
	id: "doomsday",
	name: "DOOMBOOTH",
	tagline: "Step into the Incursion.",
	watermark: "DOOMBOOTH",
	defaultFrameId: DOOMSDAY_FRAMES[0].id,
	defaultFilterId: DEFAULT_FILTER_ID,
	defaultStampText: DOOMSDAY_STAMPS[0].text,
	palette: DOOMSDAY_PALETTE,
	frames: DOOMSDAY_FRAMES,
	filters: CORE_FILTERS,
	stickers: DOOMSDAY_STICKERS,
	stamps: DOOMSDAY_STAMPS,
};
