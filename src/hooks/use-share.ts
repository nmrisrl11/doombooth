import { useCallback, useEffect, useRef, useState } from "react";
import { APP_CONFIG, type ExportFileExtension, formatExportFilename } from "@/config/app";
import {
	buildExportAnalyticsMetadata,
	type ExportAnalyticsMetadata,
	trackBoothExport,
} from "@/lib/analytics";
import { exportBoothPngBlob, type RenderBoothOptions } from "@/lib/renderer";
import type { LayoutId } from "@/themes/types";

export type ExportStatus = "idle" | "exporting" | "saved" | "shared" | "error";

export type ExportRenderParams = Omit<RenderBoothOptions, "includeStickers" | "targetCanvas">;

export interface ExportBlobOptions {
	readonly extension?: ExportFileExtension;
	readonly mimeType?: string;
	readonly layoutId?: LayoutId;
	readonly analytics?: ExportAnalyticsMetadata;
}

export interface UseShareResult {
	readonly canWebShare: boolean;
	readonly status: ExportStatus;
	readonly isExporting: boolean;
	readonly errorMessage: string | null;
	readonly downloadPng: (params: ExportRenderParams) => Promise<void>;
	readonly sharePng: (params: ExportRenderParams) => Promise<void>;
	readonly downloadBlob: (blob: Blob, options?: ExportBlobOptions) => void;
	readonly shareBlob: (blob: Blob, options?: ExportBlobOptions) => Promise<void>;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.rel = "noopener";
	document.body.append(link);
	link.click();
	link.remove();

	// Delay revocation briefly so Safari/Firefox finish initiating the download.
	// Kept independent of component unmount so the Blob URL is always revoked even if the user navigates away.
	window.setTimeout(() => {
		URL.revokeObjectURL(url);
	}, 4000);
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

	const downloadBlob = useCallback(
		(blob: Blob, options?: ExportBlobOptions) => {
			setErrorMessage(null);
			const extension = options?.extension ?? (blob.type === "image/gif" ? "gif" : "png");
			const filename = formatExportFilename("doombooth", new Date(), extension);
			triggerBlobDownload(blob, filename);
			trackBoothExport({
				...options?.analytics,
				layout: options?.analytics?.layout ?? options?.layoutId,
				method: "download",
				format: extension,
			});
			setStatus("saved");
			scheduleResetStatus();
		},
		[scheduleResetStatus],
	);

	const shareOrDownloadBlob = useCallback(
		async (blob: Blob, options?: ExportBlobOptions) => {
			const extension = options?.extension ?? (blob.type === "image/gif" ? "gif" : "png");
			const mimeType = options?.mimeType ?? (extension === "gif" ? "image/gif" : "image/png");
			const filename = formatExportFilename("doombooth", new Date(), extension);
			const file = new File([blob], filename, { type: mimeType });

			if (canWebShare && navigator.canShare({ files: [file] })) {
				try {
					await navigator.share({
						title: APP_CONFIG.name,
						text: APP_CONFIG.tagline,
						files: [file],
					});
					trackBoothExport({
						...options?.analytics,
						layout: options?.analytics?.layout ?? options?.layoutId,
						method: "share",
						format: extension,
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

			triggerBlobDownload(blob, filename);
			trackBoothExport({
				...options?.analytics,
				layout: options?.analytics?.layout ?? options?.layoutId,
				method: "download",
				format: extension,
			});
			setStatus("saved");
			scheduleResetStatus();
		},
		[canWebShare, scheduleResetStatus],
	);

	const downloadPng = useCallback(
		async (params: ExportRenderParams) => {
			setStatus("exporting");
			setErrorMessage(null);
			try {
				const blob = await exportBoothPngBlob(params);
				downloadBlob(blob, {
					extension: "png",
					mimeType: "image/png",
					layoutId: params.layoutId,
					analytics: buildExportAnalyticsMetadata(params),
				});
			} catch (error: unknown) {
				setStatus("error");
				setErrorMessage(
					error instanceof Error ? error.message : "Failed to export PNG. Please try again.",
				);
			}
		},
		[downloadBlob],
	);

	const sharePng = useCallback(
		async (params: ExportRenderParams) => {
			setStatus("exporting");
			setErrorMessage(null);
			try {
				const blob = await exportBoothPngBlob(params);
				await shareOrDownloadBlob(blob, {
					extension: "png",
					mimeType: "image/png",
					layoutId: params.layoutId,
					analytics: buildExportAnalyticsMetadata(params),
				});
			} catch (error: unknown) {
				setStatus("error");
				setErrorMessage(
					error instanceof Error ? error.message : "Failed to share image. Please try again.",
				);
			}
		},
		[shareOrDownloadBlob],
	);

	const shareBlob = useCallback(
		async (blob: Blob, options?: ExportBlobOptions) => {
			setStatus("exporting");
			setErrorMessage(null);
			try {
				await shareOrDownloadBlob(blob, options);
			} catch (error: unknown) {
				setStatus("error");
				setErrorMessage(
					error instanceof Error ? error.message : "Failed to share image. Please try again.",
				);
			}
		},
		[shareOrDownloadBlob],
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
