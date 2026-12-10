import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

interface SchedulerWithYield {
	yield?: () => Promise<void>;
}

/**
 * Yields back to the browser event loop (preferring `scheduler.yield()` when available)
 * so heavy Canvas 2D / GIF encoding work does not block user input.
 */
export async function yieldToMain(): Promise<void> {
	if (typeof globalThis !== "undefined" && "scheduler" in globalThis) {
		const sched = (globalThis as unknown as { scheduler?: SchedulerWithYield }).scheduler;
		if (typeof sched?.yield === "function") {
			await sched.yield();
			return;
		}
	}
	await new Promise<void>((resolve) => {
		setTimeout(resolve, 0);
	});
}

export function createUniqueId(prefix: string): string {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
		return crypto.randomUUID();
	}
	return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getPreferredScrollBehavior(): ScrollBehavior {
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
