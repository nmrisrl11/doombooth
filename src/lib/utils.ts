import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}

export function createUniqueId(prefix: string): string {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
		return crypto.randomUUID();
	}
	return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getPreferredScrollBehavior(): ScrollBehavior {
	if (typeof window === "undefined") return "auto";
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function scrollToTop(): void {
	if (typeof window === "undefined") return;
	window.scrollTo({ top: 0, behavior: getPreferredScrollBehavior() });
	if (window.location.hash) {
		window.history.replaceState(null, "", window.location.pathname + window.location.search);
	}
}

export function scrollToSection(sectionId: string): boolean {
	if (typeof document === "undefined") return false;
	const target = document.getElementById(sectionId);
	if (!target) return false;
	target.scrollIntoView({ behavior: getPreferredScrollBehavior(), block: "start" });
	const hash = `#${sectionId}`;
	if (window.location.hash !== hash) {
		window.history.replaceState(null, "", hash);
	}
	return true;
}
