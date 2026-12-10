import { useCallback, useEffect, useRef, useState } from "react";
import { createUniqueId } from "@/lib/utils";
import type { CapturedPhoto } from "@/themes/types";

export type CameraFacingMode = "user" | "environment";

export type CameraStatus = "idle" | "requesting" | "ready" | "denied" | "unavailable" | "error";

export interface UseCameraOptions {
	readonly enabled: boolean;
	readonly initialFacingMode?: CameraFacingMode;
}

export interface UseCameraResult {
	readonly videoRef: React.RefObject<HTMLVideoElement | null>;
	readonly status: CameraStatus;
	readonly errorMessage: string | null;
	readonly facingMode: CameraFacingMode;
	readonly mirrored: boolean;
	readonly toggleFacingMode: () => void;
	readonly toggleMirror: () => void;
	readonly retry: () => void;
	readonly stopCamera: () => void;
	readonly captureFrame: () => Promise<CapturedPhoto | null>;
}

function stopMediaStream(stream: MediaStream | null): void {
	if (!stream) return;
	for (const track of stream.getTracks()) {
		track.stop();
	}
}

function mapCameraError(error: unknown): { status: CameraStatus; message: string } {
	if (error instanceof DOMException) {
		if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
			return {
				status: "denied",
				message: "Camera access is blocked. Allow camera access or upload a photo.",
			};
		}
		if (
			error.name === "NotFoundError" ||
			error.name === "DevicesNotFoundError" ||
			error.name === "OverconstrainedError"
		) {
			return {
				status: "unavailable",
				message: "No compatible camera was found on this device. You can upload a photo instead.",
			};
		}
		if (error.name === "NotReadableError" || error.name === "TrackStartError") {
			return {
				status: "error",
				message: "Camera is in use by another app. Close it and retry, or upload a photo.",
			};
		}
	}
	return {
		status: "error",
		message: "Unable to start camera. Retry or switch to Upload Photo.",
	};
}

export function useCamera(options: UseCameraOptions): UseCameraResult {
	const { enabled, initialFacingMode = "user" } = options;
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const streamRef = useRef<MediaStream | null>(null);
	const requestIdRef = useRef(0);

	const [facingMode, setFacingMode] = useState<CameraFacingMode>(initialFacingMode);
	const [mirrored, setMirrored] = useState<boolean>(initialFacingMode === "user");
	const [retryToken, setRetryToken] = useState(0);

	const requestKey = `${facingMode}:${retryToken}`;
	const [cameraResult, setCameraResult] = useState<{
		readonly key: string;
		readonly status: Exclude<CameraStatus, "idle" | "requesting">;
		readonly errorMessage: string | null;
	} | null>(null);

	const hasMediaDevices =
		typeof navigator !== "undefined" &&
		Boolean(navigator.mediaDevices) &&
		typeof navigator.mediaDevices.getUserMedia === "function";

	const status: CameraStatus = !enabled
		? "idle"
		: !hasMediaDevices
			? "unavailable"
			: cameraResult?.key === requestKey
				? cameraResult.status
				: "requesting";

	const errorMessage: string | null = !enabled
		? null
		: !hasMediaDevices
			? "Camera API is unavailable in this browser. Upload a photo instead."
			: cameraResult?.key === requestKey
				? cameraResult.errorMessage
				: null;

	const stopCamera = useCallback(() => {
		requestIdRef.current += 1;
		stopMediaStream(streamRef.current);
		streamRef.current = null;
		if (videoRef.current) {
			videoRef.current.srcObject = null;
		}
	}, []);

	useEffect(() => {
		const videoEl = videoRef.current;
		if (!enabled || !hasMediaDevices) {
			stopMediaStream(streamRef.current);
			streamRef.current = null;
			if (videoEl) {
				videoEl.srcObject = null;
			}
			return;
		}

		const currentRequestId = ++requestIdRef.current;
		let cancelled = false;

		// Stop any previous stream before requesting the new facingMode.
		stopMediaStream(streamRef.current);
		streamRef.current = null;

		const constraints: MediaStreamConstraints = {
			audio: false,
			video: {
				facingMode: { ideal: facingMode },
				width: { ideal: 1920 },
				height: { ideal: 1080 },
			},
		};

		navigator.mediaDevices
			.getUserMedia(constraints)
			.then(async (stream) => {
				if (cancelled || requestIdRef.current !== currentRequestId) {
					stopMediaStream(stream);
					return;
				}

				streamRef.current = stream;
				const activeVideo = videoRef.current ?? videoEl;
				if (activeVideo) {
					activeVideo.srcObject = stream;
					try {
						await activeVideo.play();
					} catch {
						// Some mobile browsers defer play until metadata is ready.
					}
				}

				if (!cancelled && requestIdRef.current === currentRequestId) {
					setCameraResult({ key: requestKey, status: "ready", errorMessage: null });
				}
			})
			.catch((error: unknown) => {
				if (cancelled || requestIdRef.current !== currentRequestId) return;
				const mapped = mapCameraError(error);
				const resolvedStatus =
					mapped.status === "denied" || mapped.status === "unavailable" ? mapped.status : "error";
				setCameraResult({ key: requestKey, status: resolvedStatus, errorMessage: mapped.message });
			});

		return () => {
			cancelled = true;
			stopMediaStream(streamRef.current);
			streamRef.current = null;
			if (videoEl) {
				videoEl.srcObject = null;
			}
		};
	}, [enabled, facingMode, hasMediaDevices, requestKey]);

	const toggleFacingMode = useCallback(() => {
		setFacingMode((prev) => {
			const next = prev === "user" ? "environment" : "user";
			setMirrored(next === "user");
			return next;
		});
	}, []);

	const toggleMirror = useCallback(() => {
		setMirrored((prev) => !prev);
	}, []);

	const retry = useCallback(() => {
		setRetryToken((prev) => prev + 1);
	}, []);

	const captureFrame = useCallback(async (): Promise<CapturedPhoto | null> => {
		const videoEl = videoRef.current;
		if (!videoEl || videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) {
			return null;
		}

		const width = videoEl.videoWidth;
		const height = videoEl.videoHeight;
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;

		try {
			const ctx = canvas.getContext("2d");
			if (!ctx) return null;

			ctx.save();
			if (mirrored) {
				// Preserve exact horizontal parity with the mirrored front-camera preview.
				ctx.translate(width, 0);
				ctx.scale(-1, 1);
			}
			ctx.drawImage(videoEl, 0, 0, width, height);
			ctx.restore();

			const blob = await new Promise<Blob | null>((resolve) => {
				canvas.toBlob((result) => resolve(result), "image/jpeg", 0.92);
			});

			if (blob) {
				return {
					id: createUniqueId("cap"),
					src: URL.createObjectURL(blob),
					width,
					height,
					isObjectUrl: true,
					mirrored,
					capturedAt: Date.now(),
				};
			}

			return {
				id: createUniqueId("cap"),
				src: canvas.toDataURL("image/jpeg", 0.92),
				width,
				height,
				isObjectUrl: false,
				mirrored,
				capturedAt: Date.now(),
			};
		} finally {
			// Immediately release the camera-resolution RGBA backing buffer (critical on iOS Safari).
			canvas.width = 0;
			canvas.height = 0;
		}
	}, [mirrored]);

	return {
		videoRef,
		status,
		errorMessage,
		facingMode,
		mirrored,
		toggleFacingMode,
		toggleMirror,
		retry,
		stopCamera,
		captureFrame,
	};
}
