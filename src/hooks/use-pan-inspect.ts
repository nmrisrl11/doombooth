import { useCallback, useLayoutEffect, useRef } from "react";

interface UsePanInspectOptions {
	readonly enabled: boolean;
	/** Reset pan offset whenever this key changes (e.g. preview URL or zoom toggle). */
	readonly resetKey?: string | null;
}

interface DragState {
	readonly pointerId: number;
	readonly startClientX: number;
	readonly startClientY: number;
	readonly startPanX: number;
	readonly startPanY: number;
	readonly maxX: number;
	readonly maxY: number;
}

const PAN_PADDING_PX = 16;
const KEYBOARD_PAN_STEP_PX = 48;
const HINT_REAPPEAR_DELAY_MS = 1800;

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

/**
 * High-performance 1:1 drag-to-pan controller for inspecting full-resolution images.
 * Uses direct-DOM `translate3d()` updates coalesced via `requestAnimationFrame`
 * so panning causes zero React re-renders, zero layout thrash, and releases GPU
 * `will-change` hints immediately on pointer release.
 */
export function usePanInspect({ enabled, resetKey }: UsePanInspectOptions) {
	const viewportRef = useRef<HTMLDivElement | null>(null);
	const targetRef = useRef<HTMLImageElement | null>(null);

	const panRef = useRef({ x: 0, y: 0 });
	const dragRef = useRef<DragState | null>(null);
	const rafIdRef = useRef<number | null>(null);
	const hintTimerRef = useRef<number | null>(null);

	const clearHintTimer = useCallback(() => {
		if (hintTimerRef.current !== null) {
			window.clearTimeout(hintTimerRef.current);
			hintTimerRef.current = null;
		}
	}, []);

	const hideHint = useCallback(() => {
		clearHintTimer();
		if (viewportRef.current) {
			viewportRef.current.dataset.hintVisible = "false";
		}
	}, [clearHintTimer]);

	const scheduleShowHint = useCallback(() => {
		clearHintTimer();
		hintTimerRef.current = window.setTimeout(() => {
			hintTimerRef.current = null;
			if (!dragRef.current && viewportRef.current) {
				viewportRef.current.dataset.hintVisible = "true";
			}
		}, HINT_REAPPEAR_DELAY_MS);
	}, [clearHintTimer]);

	const applyTransform = useCallback((x: number, y: number) => {
		const target = targetRef.current;
		if (!target) return;
		target.style.transform = `translate3d(${x}px, ${y}px, 0)`;
	}, []);

	const computeBounds = useCallback((): { maxX: number; maxY: number } => {
		const viewport = viewportRef.current;
		const target = targetRef.current;
		if (!viewport || !target) {
			return { maxX: 0, maxY: 0 };
		}
		const contentW = target.naturalWidth || target.offsetWidth;
		const contentH = target.naturalHeight || target.offsetHeight;
		const overflowX = contentW - viewport.clientWidth;
		const overflowY = contentH - viewport.clientHeight;
		const maxX = overflowX > 0 ? Math.ceil(overflowX / 2) + PAN_PADDING_PX : 0;
		const maxY = overflowY > 0 ? Math.ceil(overflowY / 2) + PAN_PADDING_PX : 0;
		return { maxX, maxY };
	}, []);

	const resetPan = useCallback(() => {
		if (rafIdRef.current !== null) {
			window.cancelAnimationFrame(rafIdRef.current);
			rafIdRef.current = null;
		}
		clearHintTimer();
		dragRef.current = null;
		panRef.current = { x: 0, y: 0 };
		const target = targetRef.current;
		if (target) {
			target.style.transform = "";
			target.style.willChange = "";
		}
		if (viewportRef.current) {
			viewportRef.current.dataset.dragging = "false";
			viewportRef.current.dataset.hintVisible = "true";
		}
	}, [clearHintTimer]);

	// Reset pan synchronously before paint whenever inspection mode toggles or the image changes.
	useLayoutEffect(() => {
		resetPan();
		return () => {
			if (rafIdRef.current !== null) {
				window.cancelAnimationFrame(rafIdRef.current);
				rafIdRef.current = null;
			}
			clearHintTimer();
		};
	}, [enabled, resetKey, resetPan, clearHintTimer]);

	const scheduleApply = useCallback(() => {
		if (rafIdRef.current !== null) return;
		rafIdRef.current = window.requestAnimationFrame(() => {
			rafIdRef.current = null;
			applyTransform(panRef.current.x, panRef.current.y);
		});
	}, [applyTransform]);

	const onPointerDown = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			if (!enabled) return;
			if (event.pointerType === "mouse" && event.button !== 0) return;

			const viewport = viewportRef.current;
			const target = targetRef.current;
			if (!viewport || !target) return;

			const { maxX, maxY } = computeBounds();
			if (maxX === 0 && maxY === 0) return;

			event.preventDefault();
			viewport.setPointerCapture(event.pointerId);
			viewport.dataset.dragging = "true";
			hideHint();
			target.style.willChange = "transform";

			dragRef.current = {
				pointerId: event.pointerId,
				startClientX: event.clientX,
				startClientY: event.clientY,
				startPanX: panRef.current.x,
				startPanY: panRef.current.y,
				maxX,
				maxY,
			};
		},
		[enabled, computeBounds, hideHint],
	);

	const onPointerMove = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			const drag = dragRef.current;
			if (!drag || drag.pointerId !== event.pointerId) return;

			const nextX = clamp(
				drag.startPanX + (event.clientX - drag.startClientX),
				-drag.maxX,
				drag.maxX,
			);
			const nextY = clamp(
				drag.startPanY + (event.clientY - drag.startClientY),
				-drag.maxY,
				drag.maxY,
			);

			panRef.current = { x: nextX, y: nextY };
			scheduleApply();
		},
		[scheduleApply],
	);

	const finishDrag = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			const drag = dragRef.current;
			if (!drag || drag.pointerId !== event.pointerId) return;

			dragRef.current = null;
			const viewport = viewportRef.current;
			if (viewport) {
				viewport.dataset.dragging = "false";
				if (viewport.hasPointerCapture(event.pointerId)) {
					viewport.releasePointerCapture(event.pointerId);
				}
			}
			if (targetRef.current) {
				targetRef.current.style.willChange = "";
			}
			scheduleShowHint();
		},
		[scheduleShowHint],
	);

	const onKeyDown = useCallback(
		(event: React.KeyboardEvent<HTMLDivElement>) => {
			if (!enabled) return;
			const { maxX, maxY } = computeBounds();
			if (maxX === 0 && maxY === 0) return;

			let dx = 0;
			let dy = 0;
			switch (event.key) {
				case "ArrowLeft":
					dx = KEYBOARD_PAN_STEP_PX;
					break;
				case "ArrowRight":
					dx = -KEYBOARD_PAN_STEP_PX;
					break;
				case "ArrowUp":
					dy = KEYBOARD_PAN_STEP_PX;
					break;
				case "ArrowDown":
					dy = -KEYBOARD_PAN_STEP_PX;
					break;
				case "Home":
				case "0":
					event.preventDefault();
					panRef.current = { x: 0, y: 0 };
					applyTransform(0, 0);
					return;
				default:
					return;
			}

			event.preventDefault();
			hideHint();
			const nextX = clamp(panRef.current.x + dx, -maxX, maxX);
			const nextY = clamp(panRef.current.y + dy, -maxY, maxY);
			panRef.current = { x: nextX, y: nextY };
			applyTransform(nextX, nextY);
			scheduleShowHint();
		},
		[enabled, computeBounds, applyTransform, hideHint, scheduleShowHint],
	);

	return {
		viewportRef,
		targetRef,
		handlers: {
			onPointerDown,
			onPointerMove,
			onPointerUp: finishDrag,
			onPointerCancel: finishDrag,
			onKeyDown,
		},
	};
}
