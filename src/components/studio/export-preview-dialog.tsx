import {
	ArrowLeftRightIcon,
	CheckIcon,
	FilmIcon,
	ImageIcon,
	MoveIcon,
	RefreshCwIcon,
	RepeatIcon,
	XIcon,
	ZoomInIcon,
	ZoomOutIcon,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ApertureSpinnerIcon, BoothShareIcon, ExportPrintIcon } from "@/components/icons";
import { ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { usePanInspect } from "@/hooks/use-pan-inspect";
import type { ExportBlobOptions, ExportRenderParams, ExportStatus } from "@/hooks/use-share";
import {
	exportBoothGifBlob,
	GIF_EXPORT_HEIGHT,
	GIF_EXPORT_WIDTH,
	GIF_PACE_OPTIONS,
	type GifMotionMode,
	type GifPaceId,
	supportsAnimatedGif,
} from "@/lib/gif-exporter";
import { exportBoothPngBlob } from "@/lib/renderer";
import { cn } from "@/lib/utils";
import type { LayoutPreset } from "@/themes/types";

type ExportFormat = "png" | "gif";
type PreviewZoomMode = "fit" | "actual";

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

	const exportOptions: ExportBlobOptions =
		activeFormat === "gif"
			? { extension: "gif", mimeType: "image/gif" }
			: { extension: "png", mimeType: "image/png" };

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
					<aside
						aria-label="Export settings and actions"
						className="flex flex-col gap-5 border-t border-border/80 bg-card p-5 md:border-t-0 md:border-l"
					>
						<div className="flex flex-col gap-4">
							{canExportGif ? (
								<div className="flex flex-col gap-2">
									<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
										Format
									</span>
									<div className="rounded-xl border border-border/75 bg-background/80 p-1">
										<ToggleGroup
											type="single"
											size="sm"
											spacing={1}
											value={activeFormat}
											aria-label="Export file format"
											onValueChange={handleFormatChange}
											className="grid w-full grid-cols-2"
										>
											<ToggleGroupItem
												value="png"
												className="booth-tactile h-8 w-full gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground [&[data-state=on]_svg]:text-accent-glow"
											>
												<ImageIcon aria-hidden="true" className="size-3.5" />
												<span>Static PNG</span>
											</ToggleGroupItem>
											<ToggleGroupItem
												value="gif"
												className="booth-tactile h-8 w-full gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground [&[data-state=on]_svg]:text-accent-glow"
											>
												<FilmIcon aria-hidden="true" className="size-3.5" />
												<span>Animated GIF</span>
											</ToggleGroupItem>
										</ToggleGroup>
									</div>
								</div>
							) : null}

							{activeFormat === "png" ? (
								<div className="flex flex-col gap-2">
									<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
										Inspection View
									</span>
									<div className="rounded-xl border border-border/75 bg-background/80 p-1">
										<ToggleGroup
											type="single"
											size="sm"
											spacing={1}
											value={zoomMode}
											disabled={!previewUrl}
											aria-label="Preview zoom level"
											onValueChange={handleZoomChange}
											className="grid w-full grid-cols-2"
										>
											<ToggleGroupItem
												value="fit"
												className="booth-tactile h-8 w-full gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground [&[data-state=on]_svg]:text-accent-glow"
											>
												<ZoomOutIcon aria-hidden="true" className="size-3.5" />
												<span>Fit View</span>
											</ToggleGroupItem>
											<ToggleGroupItem
												value="actual"
												className="booth-tactile h-8 w-full gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground [&[data-state=on]_svg]:text-accent-glow"
											>
												<ZoomInIcon aria-hidden="true" className="size-3.5" />
												<span>Inspect 100%</span>
											</ToggleGroupItem>
										</ToggleGroup>
									</div>
								</div>
							) : (
								<>
									<div className="flex flex-col gap-2">
										<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
											Motion
										</span>
										<div className="rounded-xl border border-border/75 bg-background/80 p-1">
											<ToggleGroup
												type="single"
												size="sm"
												spacing={1}
												value={gifMode}
												aria-label="GIF playback motion"
												onValueChange={(nextValue) => {
													if (nextValue === "loop" || nextValue === "boomerang") {
														setGifMode(nextValue);
													}
												}}
												className="grid w-full grid-cols-2"
											>
												<ToggleGroupItem
													value="loop"
													className="booth-tactile h-8 w-full gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground [&[data-state=on]_svg]:text-accent-glow"
												>
													<RepeatIcon aria-hidden="true" className="size-3.5" />
													<span>Loop</span>
												</ToggleGroupItem>
												<ToggleGroupItem
													value="boomerang"
													className="booth-tactile h-8 w-full gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground [&[data-state=on]_svg]:text-accent-glow"
												>
													<ArrowLeftRightIcon aria-hidden="true" className="size-3.5" />
													<span>Boomerang</span>
												</ToggleGroupItem>
											</ToggleGroup>
										</div>
									</div>

									<div className="flex flex-col gap-2">
										<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
											Speed
										</span>
										<div className="rounded-xl border border-border/75 bg-background/80 p-1">
											<ToggleGroup
												type="single"
												size="sm"
												spacing={1}
												value={gifPace}
												aria-label="GIF playback speed"
												onValueChange={(nextValue) => {
													if (
														nextValue === "fast" ||
														nextValue === "normal" ||
														nextValue === "slow"
													) {
														setGifPace(nextValue);
													}
												}}
												className="grid w-full grid-cols-3"
											>
												{GIF_PACE_OPTIONS.map((option) => (
													<ToggleGroupItem
														key={option.id}
														value={option.id}
														className="booth-tactile h-8 w-full rounded-lg border border-transparent px-2 font-mono text-xs text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
													>
														{option.label}
													</ToggleGroupItem>
												))}
											</ToggleGroup>
										</div>
									</div>
								</>
							)}
						</div>

						{/* Output Spec & Primary Export Actions */}
						<div className="flex flex-col gap-3.5 md:mt-auto">
							<Separator />

							<dl className="grid gap-1.5 rounded-xl border border-border/70 bg-background/60 px-3.5 py-2.5 font-mono text-xs">
								<div className="flex items-center justify-between gap-2">
									<dt className="text-muted-foreground">Output</dt>
									<dd className="truncate text-foreground uppercase">{outputTitle}</dd>
								</div>
								<div className="flex items-center justify-between gap-2">
									<dt className="text-muted-foreground">Dimensions</dt>
									<dd className="text-accent-silver tabular-nums">{displayDimensions}</dd>
								</div>
								<div className="flex items-center justify-between gap-2">
									<dt className="text-muted-foreground">File</dt>
									<dd className="text-accent-silver tabular-nums">
										{previewBlob
											? `${formatFileSize(previewBlob.size)} ${formatLabel}`
											: isRendering
												? "Preparing..."
												: "—"}
									</dd>
								</div>
							</dl>

							<div className="grid grid-cols-[auto_1fr] gap-2 md:flex md:flex-col">
								<Button
									type="button"
									disabled={!previewBlob || isSharing}
									onClick={() => {
										if (previewBlob) {
											onDownloadBlob(previewBlob, exportOptions);
										}
									}}
									className="booth-tactile order-2 h-10 w-full px-4 font-semibold md:order-1"
								>
									<span className="inline-grid place-items-center">
										<span
											aria-hidden={shareStatus !== "saved"}
											className={cn(
												"col-start-1 row-start-1 inline-flex items-center gap-2",
												shareStatus !== "saved" && "invisible",
											)}
										>
											<CheckIcon aria-hidden="true" className="size-4" />
											Saved {formatLabel}
										</span>
										<span
											aria-hidden={shareStatus === "saved"}
											className={cn(
												"col-start-1 row-start-1 inline-flex items-center gap-2",
												shareStatus === "saved" && "invisible",
											)}
										>
											<ExportPrintIcon aria-hidden="true" className="size-4" />
											Download {formatLabel}
										</span>
									</span>
								</Button>

								<Button
									type="button"
									variant="outline"
									disabled={!previewBlob || isSharing}
									onClick={() => {
										if (previewBlob) {
											onShareBlob(previewBlob, exportOptions);
										}
									}}
									className="booth-tactile order-1 h-10 w-full px-4 md:order-2"
								>
									<span className="inline-grid place-items-center">
										<span
											aria-hidden={shareStatus !== "shared"}
											className={cn(
												"col-start-1 row-start-1 inline-flex items-center gap-2",
												shareStatus !== "shared" && "invisible",
											)}
										>
											<CheckIcon aria-hidden="true" className="size-4 text-accent-glow" />
											Shared
										</span>
										<span
											aria-hidden={shareStatus === "shared"}
											className={cn(
												"col-start-1 row-start-1 inline-flex items-center gap-2",
												shareStatus === "shared" && "invisible",
											)}
										>
											<BoothShareIcon aria-hidden="true" className="size-4" />
											Share
										</span>
									</span>
								</Button>
							</div>
						</div>
					</aside>
				</div>
			</DialogContent>
		</Dialog>
	);
}
