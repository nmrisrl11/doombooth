import { MoveIcon, RefreshCwIcon, XIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ApertureSpinnerIcon } from "@/components/icons";
import { ErrorState } from "@/components/states";
import {
	type ExportFormat,
	ExportInspectorPanel,
	type PreviewZoomMode,
} from "@/components/studio/export-inspector-panel";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { usePanInspect } from "@/hooks/use-pan-inspect";
import type { ExportBlobOptions, ExportRenderParams, ExportStatus } from "@/hooks/use-share";
import { buildExportAnalyticsMetadata } from "@/lib/analytics";
import {
	exportBoothGifBlob,
	GIF_EXPORT_HEIGHT,
	GIF_EXPORT_WIDTH,
	type GifMotionMode,
	type GifPaceId,
	supportsAnimatedGif,
} from "@/lib/gif-exporter";
import { exportBoothPngBlob } from "@/lib/renderer";
import { cn } from "@/lib/utils";
import type { LayoutPreset } from "@/themes/types";

interface ExportPreviewDialogProps {
	readonly open: boolean;
	readonly onOpenChange: (open: boolean) => void;
	readonly layout: LayoutPreset;
	readonly exportParams: ExportRenderParams;
	readonly shareStatus: ExportStatus;
	readonly isSharing: boolean;
	readonly onDownloadBlob: (blob: Blob, options?: ExportBlobOptions) => void;
	readonly onShareBlob: (blob: Blob, options?: ExportBlobOptions) => void;
}

interface RenderSnapshot {
	readonly params: ExportRenderParams;
	readonly format: ExportFormat;
	readonly gifMode: GifMotionMode;
	readonly gifPace: GifPaceId;
	readonly blob: Blob | null;
	readonly url: string | null;
	readonly error: string | null;
}

function formatFileSize(bytes: number): string {
	if (bytes < 1024 * 1024) {
		return `${Math.max(1, Math.round(bytes / 1024))} KB`;
	}
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ExportPreviewDialog({
	open,
	onOpenChange,
	layout,
	exportParams,
	shareStatus,
	isSharing,
	onDownloadBlob,
	onShareBlob,
}: ExportPreviewDialogProps) {
	const [snapshot, setSnapshot] = useState<RenderSnapshot | null>(null);
	const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
	const [gifMode, setGifMode] = useState<GifMotionMode>("boomerang");
	const [gifPace, setGifPace] = useState<GifPaceId>("normal");
	const [zoomMode, setZoomMode] = useState<PreviewZoomMode>("fit");
	const [retryAttempt, setRetryAttempt] = useState(0);

	const canExportGif = supportsAnimatedGif(exportParams.slots);
	const activeFormat: ExportFormat = canExportGif ? exportFormat : "png";
	const isZoomed = activeFormat === "png" && zoomMode === "actual";

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				setZoomMode("fit");
				setExportFormat("png");
				setSnapshot(null);
			}
			onOpenChange(nextOpen);
		},
		[onOpenChange],
	);

	const handleFormatChange = useCallback((nextValue: string) => {
		if (nextValue !== "png" && nextValue !== "gif") return;
		setZoomMode("fit");
		setExportFormat(nextValue);
	}, []);

	const handleZoomChange = useCallback((nextValue: string) => {
		if (nextValue !== "fit" && nextValue !== "actual") return;
		setZoomMode(nextValue);
	}, []);

	const handleRetryRender = useCallback(() => {
		setSnapshot(null);
		setRetryAttempt((prev) => prev + 1);
	}, []);

	useEffect(() => {
		if (!open) return;

		let cancelled = false;
		let createdUrl: string | null = null;
		const controller = new AbortController();

		const renderPromise =
			activeFormat === "gif"
				? exportBoothGifBlob({
						...exportParams,
						mode: gifMode,
						pace: gifPace,
						signal: controller.signal,
					})
				: exportBoothPngBlob({
						...exportParams,
						signal: controller.signal,
					});

		void renderPromise
			.then((blob) => {
				if (cancelled) return;
				createdUrl = URL.createObjectURL(blob);
				setSnapshot({
					params: exportParams,
					format: activeFormat,
					gifMode,
					gifPace,
					blob,
					url: createdUrl,
					error: null,
				});
			})
			.catch((error: unknown) => {
				if (cancelled || (error instanceof DOMException && error.name === "AbortError")) return;
				setSnapshot({
					params: exportParams,
					format: activeFormat,
					gifMode,
					gifPace,
					blob: null,
					url: null,
					error:
						error instanceof Error
							? error.message
							: activeFormat === "gif"
								? "Unable to encode animated GIF preview."
								: "Unable to render final PNG preview.",
				});
			});

		return () => {
			cancelled = true;
			controller.abort();
			if (createdUrl) {
				URL.revokeObjectURL(createdUrl);
			}
		};
	}, [open, exportParams, activeFormat, gifMode, gifPace, retryAttempt]);

	const activeSnapshot =
		snapshot &&
		snapshot.params === exportParams &&
		snapshot.format === activeFormat &&
		(activeFormat === "png" || (snapshot.gifMode === gifMode && snapshot.gifPace === gifPace))
			? snapshot
			: null;
	const previewUrl = activeSnapshot?.url ?? null;
	const previewBlob = activeSnapshot?.blob ?? null;
	const renderError = activeSnapshot?.error ?? null;
	const isRendering = open && !activeSnapshot;

	const outputTitle = activeFormat === "gif" ? "4-Cut Flipbook" : layout.name;
	const displayDimensions =
		activeFormat === "gif"
			? `${GIF_EXPORT_WIDTH}×${GIF_EXPORT_HEIGHT} px`
			: `${layout.width}×${layout.height} px`;
	const formatLabel = activeFormat === "gif" ? "GIF" : "PNG";

	const panInspect = usePanInspect({
		enabled: isZoomed && Boolean(previewUrl),
		resetKey: previewUrl,
	});

	const handleDownload = useCallback(() => {
		if (!previewBlob) return;
		onDownloadBlob(previewBlob, {
			extension: activeFormat,
			mimeType: activeFormat === "gif" ? "image/gif" : "image/png",
			layoutId: layout.id,
			analytics: buildExportAnalyticsMetadata(
				exportParams,
				activeFormat === "gif" ? { mode: gifMode, pace: gifPace } : undefined,
			),
		});
	}, [previewBlob, onDownloadBlob, activeFormat, layout.id, exportParams, gifMode, gifPace]);

	const handleShare = useCallback(() => {
		if (!previewBlob) return;
		onShareBlob(previewBlob, {
			extension: activeFormat,
			mimeType: activeFormat === "gif" ? "image/gif" : "image/png",
			layoutId: layout.id,
			analytics: buildExportAnalyticsMetadata(
				exportParams,
				activeFormat === "gif" ? { mode: gifMode, pace: gifPace } : undefined,
			),
		});
	}, [previewBlob, onShareBlob, activeFormat, layout.id, exportParams, gifMode, gifPace]);

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent
				showCloseButton={false}
				className="flex max-h-[92dvh] flex-col gap-0 overflow-hidden rounded-2xl border border-border/85 bg-card p-0 sm:max-w-2xl md:max-w-4xl"
			>
				{/* Clean, Unobstructed Header */}
				<DialogHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/80 px-5 py-3.5 text-left">
					<div className="min-w-0">
						<DialogTitle className="font-display text-xl font-bold tracking-wide text-foreground uppercase">
							Final Print Preview
						</DialogTitle>
						<DialogDescription className="sr-only">
							Inspect your finished {outputTitle} export, adjust format options, and download or
							share locally.
						</DialogDescription>
					</div>

					<DialogClose asChild>
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							aria-label="Close print preview"
							className="booth-tactile shrink-0 text-muted-foreground hover:text-foreground"
						>
							<XIcon aria-hidden="true" className="size-4" />
						</Button>
					</DialogClose>
				</DialogHeader>

				{/* 2-Column Split Stage: Proof Well (left) + Dedicated Export Inspector (right) */}
				<div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_18.5rem] md:overflow-hidden">
					{/* Left: Pure Matte Obsidian Proof Inspection Well */}
					<div className="flex min-h-0 flex-col bg-[#050807] p-4 sm:p-5">
						{renderError ? (
							<ErrorState
								variant="panel"
								caption="Glitch"
								title={
									activeFormat === "gif"
										? "Couldn't Encode Animated GIF"
										: "Couldn't Prepare Your Photo"
								}
								description="Something tripped up while getting your export ready. Give it another try."
								primaryAction={{
									label: "Try Again",
									onClick: handleRetryRender,
									icon: <RefreshCwIcon data-icon="inline-start" aria-hidden="true" />,
								}}
								className="h-[42dvh] rounded-xl border border-destructive/25 md:h-[64dvh]"
							/>
						) : isRendering || !previewUrl ? (
							<div className="flex h-[42dvh] flex-col items-center justify-center gap-3 rounded-xl border border-border/60 bg-[#070a09] text-center md:h-[64dvh]">
								<ApertureSpinnerIcon
									aria-hidden="true"
									className="size-7 animate-spin text-accent-glow"
								/>
								<p className="font-mono text-xs text-accent-silver">
									{activeFormat === "gif"
										? `Encoding animated GIF (${GIF_EXPORT_WIDTH}×${GIF_EXPORT_HEIGHT})...`
										: `Compositing full-resolution PNG (${layout.width}×${layout.height})...`}
								</p>
							</div>
						) : (
							<div
								ref={panInspect.viewportRef}
								role={isZoomed ? "region" : undefined}
								tabIndex={isZoomed ? 0 : undefined}
								aria-label={
									isZoomed
										? `Full-resolution ${layout.name} print preview. Drag or use arrow keys to pan.`
										: undefined
								}
								data-dragging="false"
								data-hint-visible="true"
								{...(isZoomed ? panInspect.handlers : undefined)}
								className={cn(
									"group relative flex h-[42dvh] w-full items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-[#070a09] md:h-[64dvh]",
									isZoomed
										? "cursor-grab touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[dragging=true]:cursor-grabbing"
										: "p-4",
								)}
							>
								<img
									ref={panInspect.targetRef}
									src={previewUrl}
									alt={
										activeFormat === "gif"
											? `Animated ${gifMode} 4-cut photobooth flipbook GIF`
											: isZoomed
												? `Final flattened ${layout.name} photobooth export at 100%`
												: `Final flattened ${layout.name} photobooth export`
									}
									draggable={false}
									className={cn(
										"block ring-1 ring-white/10 select-none",
										isZoomed
											? "pointer-events-none h-auto w-auto max-w-none"
											: "max-h-full w-auto max-w-full object-contain",
									)}
								/>
								{isZoomed ? (
									<span
										aria-hidden="true"
										className="pointer-events-none absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/12 bg-background/85 px-3 py-1 font-mono text-[10px] tracking-wider text-accent-silver uppercase transition-opacity duration-200 group-data-[hint-visible=false]:opacity-0"
									>
										<MoveIcon className="size-3 text-accent-glow" />
										Drag to pan
									</span>
								) : null}
							</div>
						)}
					</div>

					{/* Right: Dedicated Export Controls, Spec Readout & Actions */}
					<ExportInspectorPanel
						canExportGif={canExportGif}
						activeFormat={activeFormat}
						zoomMode={zoomMode}
						gifMode={gifMode}
						gifPace={gifPace}
						hasPreviewUrl={Boolean(previewUrl)}
						hasPreviewBlob={Boolean(previewBlob)}
						isRendering={isRendering}
						isSharing={isSharing}
						shareStatus={shareStatus}
						outputTitle={outputTitle}
						displayDimensions={displayDimensions}
						fileSizeLabel={previewBlob ? `${formatFileSize(previewBlob.size)} ${formatLabel}` : "—"}
						formatLabel={formatLabel}
						onFormatChange={handleFormatChange}
						onZoomChange={handleZoomChange}
						onGifModeChange={setGifMode}
						onGifPaceChange={setGifPace}
						onDownload={handleDownload}
						onShare={handleShare}
					/>
				</div>
			</DialogContent>
		</Dialog>
	);
}
