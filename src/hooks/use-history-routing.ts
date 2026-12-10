import { useEffect, useRef } from "react";
import {
	getStepDocumentTitle,
	normalizePathname,
	parseStepFromPathname,
	resolveAccessibleStep,
	stepToPathname,
} from "@/lib/routing";
import type { BoothStep } from "@/themes/types";

interface UseHistoryRoutingOptions {
	readonly step: BoothStep;
	readonly canEnterStudio: boolean;
	readonly setStep: (step: BoothStep) => void;
}

/**
 * Synchronizes the Zustand `step` with the browser History API (`/`, `/capture`, `/studio`)
 * and `document.title` so Back/Forward navigation, deep links, and reloads work cleanly
 * without a third-party router dependency.
 */
export function useHistoryRouting({
	step,
	canEnterStudio,
	setStep,
}: UseHistoryRoutingOptions): void {
	const hasMountedRef = useRef(false);
	const isPoppingRef = useRef(false);
	const canEnterStudioRef = useRef(canEnterStudio);
	const stepRef = useRef(step);

	useEffect(() => {
		canEnterStudioRef.current = canEnterStudio;
		stepRef.current = step;
	}, [canEnterStudio, step]);

	// Sync programmatic step transitions -> browser URL, document title, and scroll position.
	useEffect(() => {
		const targetPath = stepToPathname(step);
		const currentPath = normalizePathname(window.location.pathname);
		const search = window.location.search;

		document.title = getStepDocumentTitle(step);

		if (isPoppingRef.current) {
			isPoppingRef.current = false;
		} else if (targetPath !== null) {
			if (!hasMountedRef.current) {
				// Initial mount: normalize invalid/inaccessible paths (e.g. `/studio` with no photos)
				// using replaceState so we never leave a broken entry in the Back stack.
				if (currentPath !== targetPath) {
					window.history.replaceState({ step }, "", targetPath + search);
				} else if (step !== "hero" && window.location.hash) {
					window.history.replaceState({ step }, "", targetPath + search);
				}
			} else if (currentPath !== targetPath) {
				window.history.pushState({ step }, "", targetPath + search);
			} else if (step !== "hero" && window.location.hash) {
				window.history.replaceState({ step }, "", targetPath + search);
			}
		}

		// Reset viewport scroll on view changes; preserve hash jump on initial Hero load.
		if (hasMountedRef.current || step !== "hero" || !window.location.hash) {
			window.scrollTo({ top: 0, left: 0, behavior: "instant" });
		}

		hasMountedRef.current = true;
	}, [step]);

	// Sync browser Back/Forward (`popstate`) -> Zustand `step`.
	useEffect(() => {
		const handlePopState = () => {
			const requestedStep = parseStepFromPathname(window.location.pathname);
			const accessibleStep = resolveAccessibleStep(requestedStep, canEnterStudioRef.current);
			const accessiblePath = stepToPathname(accessibleStep);
			const currentPath = normalizePathname(window.location.pathname);

			if (accessiblePath !== null && currentPath !== accessiblePath) {
				window.history.replaceState(
					{ step: accessibleStep },
					"",
					accessiblePath + window.location.search,
				);
			}

			if (accessibleStep !== stepRef.current) {
				isPoppingRef.current = true;
				setStep(accessibleStep);
			} else {
				document.title = getStepDocumentTitle(accessibleStep);
			}
		};

		window.addEventListener("popstate", handlePopState);
		return () => {
			window.removeEventListener("popstate", handlePopState);
		};
	}, [setStep]);
}
