import { useCallback, useEffect, useRef, useState } from "react";
import { APP_CONFIG, formatExportFilename } from "@/config/app";
import { exportBoothPngBlob, type RenderBoothOptions } from "@/lib/renderer";

export type ExportStatus = "idle" | "exporting" | "saved" | "shared" | "error";

export type ExportRenderParams = Omit<RenderBoothOptions, "includeStickers" | "targetCanvas">;

export interface UseShareResult {
	readonly canWebShare: boolean;
	readonly status: ExportStatus;
	readonly isExporting: boolean;
	readonly errorMessage: string | null;
	readonly downloadPng: (params: ExportRenderParams) => Promise<void>;
	readonly sharePng: (params: ExportRenderParams) => Promise<void>;
	readonly downloadBlob: (blob: Blob) => void;
	readonly shareBlob: (blob: Blob) => Promise<void>;
}

function triggerBlobDownload(blob: Blob, filename: string, timers: Set<number>): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.rel = "noopener";
	document.body.append(link);
	link.click();
	link.remove();

	// Delay revocation briefly so Safari/Firefox finish initiating the download.
	const timerId = window.setTimeout(() => {
		timers.delete(timerId);
		URL.revokeObjectURL(url);
	}, 4000);
	timers.add(timerId);
}

export function useShare(): UseShareResult {
	const [status, setStatus] = useState<ExportStatus>("idle");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const timersRef = useRef<Set<number>>(new Set());

	const canWebShare =
		typeof navigator !== "undefined" &&
		typeof navigator.share === "function" &&
		typeof navigator.canShare === "function";

	useEffect(() => {
		const timers = timersRef.current;
		return () => {
			for (const timerId of timers) {
				window.clearTimeout(timerId);
			}
			timers.clear();
		};
	}, []);

	const scheduleResetStatus = useCallback(() => {
		const timerId = window.setTimeout(() => {
			timersRef.current.delete(timerId);
			setStatus("idle");
		}, 2400);
		timersRef.current.add(timerId);
	}, []);

	const downloadPng = useCallback(
		async (params: ExportRenderParams) => {
			setStatus("exporting");
			setErrorMessage(null);
			try {
				const blob = await exportBoothPngBlob(params);
				const filename = formatExportFilename("doombooth");
				triggerBlobDownload(blob, filename, timersRef.current);
				setStatus("saved");
				scheduleResetStatus();
			} catch (error: unknown) {
				setStatus("error");
				setErrorMessage(
					error instanceof Error ? error.message : "Failed to export PNG. Please try again.",
				);
			}
		},
		[scheduleResetStatus],
	);

	const sharePng = useCallback(
		async (params: ExportRenderParams) => {
			setStatus("exporting");
			setErrorMessage(null);
			try {
				const blob = await exportBoothPngBlob(params);
				const filename = formatExportFilename("doombooth");
				const file = new File([blob], filename, { type: "image/png" });

				if (canWebShare && navigator.canShare({ files: [file] })) {
					try {
						await navigator.share({
							title: APP_CONFIG.name,
							text: APP_CONFIG.tagline,
							files: [file],
						});
						setStatus("shared");
						scheduleResetStatus();
						return;
					} catch (shareError: unknown) {
						// User cancelling the native share sheet is not an error.
						if (shareError instanceof DOMException && shareError.name === "AbortError") {
							setStatus("idle");
							return;
						}
						// Fall through to direct download on unsupported share failure.
					}
				}

				triggerBlobDownload(blob, filename, timersRef.current);
				setStatus("saved");
				scheduleResetStatus();
			} catch (error: unknown) {
				setStatus("error");
				setErrorMessage(
					error instanceof Error ? error.message : "Failed to share image. Please try again.",
				);
			}
		},
		[canWebShare, scheduleResetStatus],
	);

	const downloadBlob = useCallback(
		(blob: Blob) => {
			setErrorMessage(null);
			const filename = formatExportFilename("doombooth");
			triggerBlobDownload(blob, filename, timersRef.current);
			setStatus("saved");
			scheduleResetStatus();
		},
		[scheduleResetStatus],
	);

	const shareBlob = useCallback(
		async (blob: Blob) => {
			setStatus("exporting");
			setErrorMessage(null);
			try {
				const filename = formatExportFilename("doombooth");
				const file = new File([blob], filename, { type: "image/png" });

				if (canWebShare && navigator.canShare({ files: [file] })) {
					try {
						await navigator.share({
							title: APP_CONFIG.name,
							text: APP_CONFIG.tagline,
							files: [file],
						});
						setStatus("shared");
						scheduleResetStatus();
						return;
					} catch (shareError: unknown) {
						if (shareError instanceof DOMException && shareError.name === "AbortError") {
							setStatus("idle");
							return;
						}
					}
				}

				triggerBlobDownload(blob, filename, timersRef.current);
				setStatus("saved");
				scheduleResetStatus();
			} catch (error: unknown) {
				setStatus("error");
				setErrorMessage(
					error instanceof Error ? error.message : "Failed to share image. Please try again.",
				);
			}
		},
		[canWebShare, scheduleResetStatus],
	);

	return {
		canWebShare,
		status,
		isExporting: status === "exporting",
		errorMessage,
		downloadPng,
		sharePng,
		downloadBlob,
		shareBlob,
	};
}
