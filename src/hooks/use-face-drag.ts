import { useCallback, useEffect, useRef } from "react";
import { clamp } from "@/lib/utils";
import { PHOTO_TRANSFORM_BOUNDS } from "@/store/booth-store";
import type { PhotoTransform } from "@/themes/types";

interface UseFaceDragOptions {
	readonly enabled: boolean;
	readonly offsetX: number;
	readonly offsetY: number;
	readonly scale: number;
	readonly rotation: number;
	readonly onUpdate: (patch: Partial<PhotoTransform>) => void;
}

interface Point {
	x: number;
	y: number;
}

interface PanSession {
	readonly mode: "pan";
	readonly pointerId: number;
	readonly startClientX: number;
	readonly startClientY: number;
	readonly startOffsetX: number;
	readonly startOffsetY: number;
	readonly stageWidth: number;
	readonly stageHeight: number;
}

interface PinchSession {
	readonly mode: "pinch";
	readonly pointerIds: readonly [number, number];
	readonly startMidX: number;
	readonly startMidY: number;
	readonly startDistance: number;
	readonly startAngleDeg: number;
	readonly startOffsetX: number;
	readonly startOffsetY: number;
	readonly startScale: number;
	readonly startRotation: number;
	readonly stageWidth: number;
	readonly stageHeight: number;
}

type GestureSession = PanSession | PinchSession;

function normalizeAngleDeltaDeg(delta: number): number {
	let normalized = delta;
	while (normalized > 180) normalized -= 360;
	while (normalized < -180) normalized += 360;
	return normalized;
}

function getTwoPointerMetrics(a: Point, b: Point) {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	return {
		midX: (a.x + b.x) / 2,
		midY: (a.y + b.y) / 2,
		distance: Math.max(12, Math.hypot(dx, dy)),
		angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
	};
}

/**
 * Handles 1:1 Pointer Events dragging (1-finger pan) and multi-touch pinch-to-zoom +
 * twist-to-rotate (2 fingers) to align a face inside the Suit Up hood, coalescing rapid
 * pointermove events via `requestAnimationFrame` so Zustand & Canvas repaint at most once
 * per display frame.
 */
export function useFaceDrag({
	enabled,
	offsetX,
	offsetY,
	scale,
	rotation,
	onUpdate,
}: UseFaceDragOptions) {
	const activePointersRef = useRef<Map<number, Point>>(new Map());
	const sessionRef = useRef<GestureSession | null>(null);
	const stageSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
	const latestTransformRef = useRef<PhotoTransform>({ offsetX, offsetY, scale, rotation });
	const pendingPatchRef = useRef<Partial<PhotoTransform> | null>(null);
	const rafIdRef = useRef<number | null>(null);

	useEffect(() => {
		if (activePointersRef.current.size === 0) {
			latestTransformRef.current = { offsetX, offsetY, scale, rotation };
		}
	}, [offsetX, offsetY, scale, rotation]);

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

	const startSessionFromActivePointers = useCallback(() => {
		const pointers = activePointersRef.current;
		const { width: stageWidth, height: stageHeight } = stageSizeRef.current;
		if (stageWidth <= 0 || stageHeight <= 0 || pointers.size === 0) {
			sessionRef.current = null;
			return;
		}

		const current = latestTransformRef.current;
		const entries = Array.from(pointers.entries());

		if (entries.length >= 2) {
			const [idA, pointA] = entries[0]!;
			const [idB, pointB] = entries[1]!;
			const metrics = getTwoPointerMetrics(pointA, pointB);
			sessionRef.current = {
				mode: "pinch",
				pointerIds: [idA, idB],
				startMidX: metrics.midX,
				startMidY: metrics.midY,
				startDistance: metrics.distance,
				startAngleDeg: metrics.angleDeg,
				startOffsetX: current.offsetX,
				startOffsetY: current.offsetY,
				startScale: current.scale,
				startRotation: current.rotation,
				stageWidth,
				stageHeight,
			};
			return;
		}

		const [id, point] = entries[0]!;
		sessionRef.current = {
			mode: "pan",
			pointerId: id,
			startClientX: point.x,
			startClientY: point.y,
			startOffsetX: current.offsetX,
			startOffsetY: current.offsetY,
			stageWidth,
			stageHeight,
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

			stageSizeRef.current = { width: rect.width, height: rect.height };
			event.currentTarget.setPointerCapture(event.pointerId);
			activePointersRef.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY,
			});

			// Flush any queued frame before re-anchoring so 1-finger -> 2-finger never jumps.
			if (rafIdRef.current !== null) {
				cancelAnimationFrame(rafIdRef.current);
				flushPending();
			}
			startSessionFromActivePointers();
		},
		[enabled, flushPending, startSessionFromActivePointers],
	);

	const onPointerMove = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			if (!activePointersRef.current.has(event.pointerId)) return;
			activePointersRef.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY,
			});

			const session = sessionRef.current;
			if (!session) return;

			let nextPatch: Partial<PhotoTransform> | null = null;

			if (session.mode === "pinch") {
				const pointA = activePointersRef.current.get(session.pointerIds[0]);
				const pointB = activePointersRef.current.get(session.pointerIds[1]);
				if (!pointA || !pointB) return;

				const metrics = getTwoPointerMetrics(pointA, pointB);
				const nextOffsetX = clamp(
					session.startOffsetX + (metrics.midX - session.startMidX) / (session.stageWidth * 0.52),
					PHOTO_TRANSFORM_BOUNDS.minOffset,
					PHOTO_TRANSFORM_BOUNDS.maxOffset,
				);
				const nextOffsetY = clamp(
					session.startOffsetY + (metrics.midY - session.startMidY) / (session.stageHeight * 0.44),
					PHOTO_TRANSFORM_BOUNDS.minOffset,
					PHOTO_TRANSFORM_BOUNDS.maxOffset,
				);
				const nextScale = clamp(
					Number((session.startScale * (metrics.distance / session.startDistance)).toFixed(3)),
					PHOTO_TRANSFORM_BOUNDS.minScale,
					PHOTO_TRANSFORM_BOUNDS.maxScale,
				);
				const nextRotation = clamp(
					Math.round(
						session.startRotation +
							normalizeAngleDeltaDeg(metrics.angleDeg - session.startAngleDeg),
					),
					PHOTO_TRANSFORM_BOUNDS.minRotation,
					PHOTO_TRANSFORM_BOUNDS.maxRotation,
				);

				latestTransformRef.current = {
					offsetX: nextOffsetX,
					offsetY: nextOffsetY,
					scale: nextScale,
					rotation: nextRotation,
				};
				nextPatch = latestTransformRef.current;
			} else if (session.pointerId === event.pointerId) {
				const nextOffsetX = clamp(
					session.startOffsetX +
						(event.clientX - session.startClientX) / (session.stageWidth * 0.52),
					PHOTO_TRANSFORM_BOUNDS.minOffset,
					PHOTO_TRANSFORM_BOUNDS.maxOffset,
				);
				const nextOffsetY = clamp(
					session.startOffsetY +
						(event.clientY - session.startClientY) / (session.stageHeight * 0.44),
					PHOTO_TRANSFORM_BOUNDS.minOffset,
					PHOTO_TRANSFORM_BOUNDS.maxOffset,
				);

				latestTransformRef.current = {
					...latestTransformRef.current,
					offsetX: nextOffsetX,
					offsetY: nextOffsetY,
				};
				nextPatch = { offsetX: nextOffsetX, offsetY: nextOffsetY };
			}

			if (!nextPatch) return;
			pendingPatchRef.current = nextPatch;

			if (rafIdRef.current === null) {
				rafIdRef.current = requestAnimationFrame(flushPending);
			}
		},
		[flushPending],
	);

	const onPointerEnd = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			if (!activePointersRef.current.has(event.pointerId)) return;
			activePointersRef.current.delete(event.pointerId);

			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}
			if (rafIdRef.current !== null) {
				cancelAnimationFrame(rafIdRef.current);
				flushPending();
			}

			// Re-anchor remaining finger seamlessly if transitioning from 2 fingers -> 1 finger.
			startSessionFromActivePointers();
		},
		[flushPending, startSessionFromActivePointers],
	);

	return {
		onPointerDown,
		onPointerMove,
		onPointerUp: onPointerEnd,
		onPointerCancel: onPointerEnd,
	};
}
