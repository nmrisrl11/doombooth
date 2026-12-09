import { useCallback, useEffect, useRef } from "react";
import type { PhotoTransform } from "@/themes/types";

interface UseFaceDragOptions {
	readonly enabled: boolean;
	readonly offsetX: number;
	readonly offsetY: number;
	readonly onUpdate: (patch: Partial<PhotoTransform>) => void;
}

interface DragSession {
	readonly pointerId: number;
	readonly startClientX: number;
	readonly startClientY: number;
	readonly startOffsetX: number;
	readonly startOffsetY: number;
	readonly stageWidth: number;
	readonly stageHeight: number;
}

/**
 * Handles 1:1 Pointer Events dragging to reposition a face inside the Suit Up hood,
 * coalescing rapid pointermove events via `requestAnimationFrame` so Zustand & Canvas
 * repaint at most once per display frame.
 */
export function useFaceDrag({ enabled, offsetX, offsetY, onUpdate }: UseFaceDragOptions) {
	const dragRef = useRef<DragSession | null>(null);
	const pendingPatchRef = useRef<Partial<PhotoTransform> | null>(null);
	const rafIdRef = useRef<number | null>(null);

	const flushPending = useCallback(() => {
		rafIdRef.current = null;
		const patch = pendingPatchRef.current;
		if (!patch) return;
		pendingPatchRef.current = null;
		onUpdate(patch);
	}, [onUpdate]);

	useEffect(() => {
		return () => {
			if (rafIdRef.current !== null) {
				cancelAnimationFrame(rafIdRef.current);
				rafIdRef.current = null;
			}
		};
	}, []);

	const onPointerDown = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			if (!enabled) return;
			if (event.button !== 0 && event.pointerType === "mouse") return;
			if ((event.target as HTMLElement).closest("[data-sticker-node], [data-sticker-control]")) {
				return;
			}

			const rect = event.currentTarget.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return;

			event.currentTarget.setPointerCapture(event.pointerId);
			dragRef.current = {
				pointerId: event.pointerId,
				startClientX: event.clientX,
				startClientY: event.clientY,
				startOffsetX: offsetX,
				startOffsetY: offsetY,
				stageWidth: rect.width,
				stageHeight: rect.height,
			};
		},
		[enabled, offsetX, offsetY],
	);

	const onPointerMove = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			const drag = dragRef.current;
			if (!drag || drag.pointerId !== event.pointerId) return;

			const dx = (event.clientX - drag.startClientX) / (drag.stageWidth * 0.52);
			const dy = (event.clientY - drag.startClientY) / (drag.stageHeight * 0.44);
			pendingPatchRef.current = {
				offsetX: drag.startOffsetX + dx,
				offsetY: drag.startOffsetY + dy,
			};

			if (rafIdRef.current === null) {
				rafIdRef.current = requestAnimationFrame(flushPending);
			}
		},
		[flushPending],
	);

	const onPointerEnd = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			const drag = dragRef.current;
			if (!drag || drag.pointerId !== event.pointerId) return;
			dragRef.current = null;

			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}
			if (rafIdRef.current !== null) {
				cancelAnimationFrame(rafIdRef.current);
				flushPending();
			}
		},
		[flushPending],
	);

	return {
		onPointerDown,
		onPointerMove,
		onPointerUp: onPointerEnd,
		onPointerCancel: onPointerEnd,
	};
}
