import { CORE_FILTERS, DEFAULT_FILTER_ID } from "@/lib/filters";
import { DOOMSDAY_FRAMES } from "@/themes/doomsday/frames";
import { DOOMSDAY_STICKERS } from "@/themes/doomsday/stickers";
import { DOOMSDAY_SUIT_TEMPLATE, DOOMSDAY_SUIT_TEMPLATES } from "@/themes/doomsday/suit";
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
	{ id: "all-roads", label: "All Roads", text: "ALL ROADS LEAD TO DOOM" },
	{ id: "kneel-doom", label: "Kneel Before Doom", text: "KNEEL BEFORE DOOM" },
	{ id: "doomsday-here", label: "Doomsday Is Here", text: "DOOMSDAY IS HERE" },
	{ id: "theaters-2026", label: "Only In Theaters", text: "ONLY IN THEATERS · DEC 2026" },
	{ id: "assemble", label: "Assemble", text: "AVENGERS ASSEMBLE · DEC 2026" },
	{ id: "whatever-it-takes", label: "Whatever It Takes", text: "WHATEVER IT TAKES" },
	{ id: "all-day", label: "All Day", text: "I CAN DO THIS ALL DAY" },
	{ id: "on-your-left", label: "On Your Left", text: "ON YOUR LEFT · EARTH-616" },
	{ id: "to-me-xmen", label: "To Me, My X-Men", text: "TO ME, MY X-MEN" },
	{ id: "wakanda-forever", label: "Wakanda Forever", text: "WAKANDA FOREVER" },
	{ id: "flame-on", label: "Flame On", text: "FLAME ON · EARTH-828" },
	{ id: "worlds-collide", label: "Worlds Collide", text: "WORLDS COLLIDE · DEC 2026" },
];

export const DOOMSDAY_THEME: ThemePack = {
	id: "doomsday",
	name: "DOOMBOOTH",
	tagline: "Step into the Incursion.",
	watermark: "DOOMBOOTH · doombooth.vercel.app",
	defaultFrameId: DOOMSDAY_FRAMES[0].id,
	defaultFilterId: DEFAULT_FILTER_ID,
	defaultTitleText: "DOOMSDAY",
	defaultStampText: DOOMSDAY_STAMPS[0].text,
	palette: DOOMSDAY_PALETTE,
	frames: DOOMSDAY_FRAMES,
	filters: CORE_FILTERS,
	stickers: DOOMSDAY_STICKERS,
	stamps: DOOMSDAY_STAMPS,
	suitTemplate: DOOMSDAY_SUIT_TEMPLATE,
	suitTemplates: DOOMSDAY_SUIT_TEMPLATES,
	suitBadgeStickerIds: {
		title: "doomsday-title-badge",
		emblem: "doomsday-emblem",
	},
};
