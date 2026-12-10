import { useCallback, useEffect, useRef, useState } from "react";
import type { CameraStatus } from "@/hooks/use-camera";
import { playCountdownTick, playShutterSound, unlockBoothAudio } from "@/lib/booth-audio";
import type { CapturedPhoto } from "@/themes/types";

export type CountdownOption = 0 | 3 | 5;
export type CapturePace = "manual" | "auto";

export const COUNTDOWN_OPTIONS: readonly CountdownOption[] = [0, 3, 5];

interface UseCaptureSequenceOptions {
	readonly cameraStatus: CameraStatus;
	readonly slotCount: number;
	readonly slots: readonly (CapturedPhoto | null)[];
	readonly activeSlotIndex: number;
	readonly capturePace: CapturePace;
	readonly countdownSeconds: CountdownOption;
	readonly sfxMuted?: boolean;
	readonly captureFrame: () => Promise<CapturedPhoto | null>;
	readonly onSetActiveSlotIndex: (index: number) => void;
	readonly onSetSlotPhoto: (index: number, photo: CapturedPhoto) => void;
	readonly onAnnounce: (message: string) => void;
}

export interface UseCaptureSequenceResult {
	readonly countdownRemaining: number | null;
	readonly isCapturingSequence: boolean;
	readonly isFlashing: boolean;
	readonly runCaptureSequence: () => Promise<void>;
	readonly cancelSequence: () => void;
}

export function useCaptureSequence({
	cameraStatus,
	slotCount,
	slots,
	activeSlotIndex,
	capturePace,
	countdownSeconds,
	sfxMuted = false,
	captureFrame,
	onSetActiveSlotIndex,
	onSetSlotPhoto,
	onAnnounce,
}: UseCaptureSequenceOptions): UseCaptureSequenceResult {
	const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null);
	const [isCapturingSequence, setIsCapturingSequence] = useState(false);
	const [isFlashing, setIsFlashing] = useState(false);

	// Track all pending timeouts & sequence cancellation cleanly for unmount/cancel safety.
	const sequenceTokenRef = useRef(0);
	const activeTimersRef = useRef<Set<number>>(new Set());
	const sfxMutedRef = useRef(sfxMuted);
	useEffect(() => {
		sfxMutedRef.current = sfxMuted;
	}, [sfxMuted]);

	const clearAllTimers = useCallback(() => {
		for (const timerId of activeTimersRef.current) {
			window.clearTimeout(timerId);
		}
		activeTimersRef.current.clear();
	}, []);

	const waitMs = useCallback((ms: number, token: number): Promise<boolean> => {
		return new Promise((resolve) => {
			if (sequenceTokenRef.current !== token) {
				resolve(false);
				return;
			}
			const timerId = window.setTimeout(() => {
				activeTimersRef.current.delete(timerId);
				resolve(sequenceTokenRef.current === token);
			}, ms);
			activeTimersRef.current.add(timerId);
		});
	}, []);

	const cancelSequence = useCallback(() => {
		sequenceTokenRef.current += 1;
		clearAllTimers();
		setIsCapturingSequence(false);
		setCountdownRemaining(null);
		setIsFlashing(false);
		onAnnounce("Capture sequence cancelled.");
	}, [clearAllTimers, onAnnounce]);

	// Clean up timers on unmount.
	useEffect(() => {
		return () => {
			sequenceTokenRef.current += 1;
			clearAllTimers();
		};
	}, [clearAllTimers]);

	// Allow Escape key to cancel an in-progress countdown sequence.
	useEffect(() => {
		if (!isCapturingSequence) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				cancelSequence();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isCapturingSequence, cancelSequence]);

	const triggerFlash = useCallback(() => {
		setIsFlashing(true);
		const timerId = window.setTimeout(() => {
			activeTimersRef.current.delete(timerId);
			setIsFlashing(false);
		}, 190);
		activeTimersRef.current.add(timerId);
	}, []);

	const runCaptureSequence = useCallback(async () => {
		if (cameraStatus !== "ready" || isCapturingSequence) return;

		if (!sfxMutedRef.current) {
			unlockBoothAudio();
		}

		// Manual mode snaps only the active slot; Auto mode sequences through all remaining empty slots.
		const emptyIndices: number[] = [];
		for (let i = 0; i < slotCount; i++) {
			const idx = (activeSlotIndex + i) % slotCount;
			if (!slots[idx]) {
				emptyIndices.push(idx);
			}
		}
		const isAutoSequence = capturePace === "auto" && slotCount > 1;
		const targets = isAutoSequence && emptyIndices.length > 0 ? emptyIndices : [activeSlotIndex];

		const token = ++sequenceTokenRef.current;
		setIsCapturingSequence(true);

		for (let stepIdx = 0; stepIdx < targets.length; stepIdx++) {
			const targetSlot = targets[stepIdx];
			onSetActiveSlotIndex(targetSlot);

			if (countdownSeconds > 0) {
				for (let sec = countdownSeconds; sec >= 1; sec--) {
					if (sequenceTokenRef.current !== token) return;
					setCountdownRemaining(sec);
					if (!sfxMutedRef.current) {
						playCountdownTick(sec);
					}
					onAnnounce(`Capturing slot ${targetSlot + 1} in ${sec}`);
					const ok = await waitMs(1000, token);
					if (!ok) return;
				}
			}

			if (sequenceTokenRef.current !== token) return;
			setCountdownRemaining(null);
			if (!sfxMutedRef.current) {
				playShutterSound();
			}
			triggerFlash();

			const photo = await captureFrame();
			if (sequenceTokenRef.current !== token) return;

			if (photo) {
				onSetSlotPhoto(targetSlot, photo);
				onAnnounce(`Captured slot ${targetSlot + 1} of ${slotCount}.`);

				// In manual mode, auto-advance focus to the next empty slot for effortless single-shot pacing.
				if (!isAutoSequence && slotCount > 1) {
					for (let offset = 1; offset < slotCount; offset++) {
						const candidate = (targetSlot + offset) % slotCount;
						if (!slots[candidate]) {
							onSetActiveSlotIndex(candidate);
							break;
						}
					}
				}
			}

			// Brief beat between sequential multi-slot snaps so the user can pose.
			if (stepIdx < targets.length - 1) {
				const ok = await waitMs(550, token);
				if (!ok) return;
			}
		}

		if (sequenceTokenRef.current === token) {
			setIsCapturingSequence(false);
			setCountdownRemaining(null);
		}
	}, [
		cameraStatus,
		isCapturingSequence,
		slotCount,
		activeSlotIndex,
		slots,
		capturePace,
		countdownSeconds,
		waitMs,
		triggerFlash,
		captureFrame,
		onSetActiveSlotIndex,
		onSetSlotPhoto,
		onAnnounce,
	]);

	return {
		countdownRemaining,
		isCapturingSequence,
		isFlashing,
		runCaptureSequence,
		cancelSequence,
	};
}
