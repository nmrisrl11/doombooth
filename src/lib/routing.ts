import { DEFAULT_ENTRY_STEP, type EntryStep } from "@/config/app";
import type { BoothStep } from "@/themes/types";

export const STEP_DOCUMENT_TITLES: Record<BoothStep, string> = {
	hero: "DOOMBOOTH — Doomsday Photobooth, Filters & Stickers",
	capture: "Capture · DOOMBOOTH",
	studio: "Studio · DOOMBOOTH",
	"not-found": "404 · Page Not Found · DOOMBOOTH",
};

/**
 * Normalizes a URL pathname for deterministic matching (lowercase, leading slash,
 * no trailing slash except for root `/`).
 */
export function normalizePathname(pathname: string): string {
	const trimmed = pathname.trim();
	if (!trimmed || trimmed === "/") return "/";
	const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
	const collapsed = withLeadingSlash.replace(/\/+/g, "/");
	const withoutTrailing = collapsed.length > 1 ? collapsed.replace(/\/+$/, "") : collapsed;
	return withoutTrailing.toLowerCase() || "/";
}

/**
 * Maps a URL pathname (`/`, `/capture`, `/studio`) to a `BoothStep`.
 * Unknown paths resolve to `"not-found"` so the dedicated 404 state renders.
 */
export function parseStepFromPathname(
	pathname: string,
	defaultEntryStep: EntryStep = DEFAULT_ENTRY_STEP,
): BoothStep {
	const normalized = normalizePathname(pathname);
	if (normalized === "/capture") return "capture";
	if (normalized === "/studio") return "studio";
	if (normalized === "/") return defaultEntryStep;
	return "not-found";
}

/**
 * Prevents entering `studio` when required photo slots are empty (for example on a
 * direct visit/reload to `/studio` or Forward navigation after clearing photos).
 */
export function resolveAccessibleStep(
	requestedStep: BoothStep,
	canEnterStudio: boolean,
): BoothStep {
	if (requestedStep === "studio" && !canEnterStudio) {
		return "capture";
	}
	return requestedStep;
}

/**
 * Converts a `BoothStep` into its canonical browser pathname.
 * Returns `null` for `"not-found"` so the unrecognized URL stays intact in the address bar.
 */
export function stepToPathname(
	step: BoothStep,
	defaultEntryStep: EntryStep = DEFAULT_ENTRY_STEP,
): string | null {
	if (step === "not-found") return null;
	if (step === "hero") return "/";
	if (step === "capture") return defaultEntryStep === "capture" ? "/" : "/capture";
	return "/studio";
}

export function getStepDocumentTitle(step: BoothStep): string {
	return STEP_DOCUMENT_TITLES[step];
}

/**
 * Resolves the initial `BoothStep` synchronously from `window.location.pathname`
 * so deep links like `/capture` render immediately without flashing the Hero view.
 */
export function getInitialBoothStep(defaultEntryStep: EntryStep = DEFAULT_ENTRY_STEP): BoothStep {
	if (typeof window === "undefined") {
		return defaultEntryStep;
	}
	const requested = parseStepFromPathname(window.location.pathname, defaultEntryStep);
	return resolveAccessibleStep(requested, false);
}
