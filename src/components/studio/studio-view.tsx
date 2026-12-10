import {
	AlertCircleIcon,
	ArrowLeftIcon,
	CheckIcon,
	RefreshCwIcon,
	RotateCcwIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BoothCameraIcon, BoothShareIcon, PrintProofIcon } from "@/components/icons";
import { EmptyState, ErrorState } from "@/components/states";
import { ExportPreviewDialog } from "@/components/studio/export-preview-dialog";
import { StickerOverlay } from "@/components/studio/sticker-overlay";
import { StudioToolDock } from "@/components/studio/studio-tool-dock";
import { SuitUpInspector } from "@/components/studio/suit-up-inspector";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFaceDrag } from "@/hooks/use-face-drag";
import { type ExportBlobOptions, useShare } from "@/hooks/use-share";
import { getLayoutPreset } from "@/lib/layouts";
import { renderBoothCanvas } from "@/lib/renderer";
import { preloadSvgStickers } from "@/lib/svg-loader";
import { cn } from "@/lib/utils";
import { useBoothStore } from "@/store/booth-store";
import { DOOMSDAY_THEME } from "@/themes/doomsday";
import type { StickerDefinition } from "@/themes/types";

export function StudioView() {
	const layoutId = useBoothStore((state) => state.layoutId);
	const slots = useBoothStore((state) => state.slots);
	const frameId = useBoothStore((state) => state.frameId);
	const filterId = useBoothStore((state) => state.filterId);
	const titleText = useBoothStore((state) => state.titleText);
	const stampText = useBoothStore((state) => state.stampText);
	const showStamp = useBoothStore((state) => state.showStamp);
	const ticketStamp = useBoothStore((state) => state.ticketStamp);
	const suitId = useBoothStore((state) => state.suitId);
	const suitBadge = useBoothStore((state) => state.suitBadge);
	const photoTransform = useBoothStore((state) => state.photoTransform);
	const stickers = useBoothStore((state) => state.stickers);
	const selectedStickerId = useBoothStore((state) => state.selectedStickerId);

	const setStep = useBoothStore((state) => state.setStep);
	const setFrameId = useBoothStore((state) => state.setFrameId);
	const setFilterId = useBoothStore((state) => state.setFilterId);
	const setTitleText = useBoothStore((state) => state.setTitleText);
	const setStampText = useBoothStore((state) => state.setStampText);
	const setShowStamp = useBoothStore((state) => state.setShowStamp);
	const setTicketStamp = useBoothStore((state) => state.setTicketStamp);
	const setSuitId = useBoothStore((state) => state.setSuitId);
	const setSuitBadge = useBoothStore((state) => state.setSuitBadge);
	const setPhotoTransform = useBoothStore((state) => state.setPhotoTransform);
	const resetPhotoTransform = useBoothStore((state) => state.resetPhotoTransform);
	const addSticker = useBoothStore((state) => state.addSticker);
	const updateSticker = useBoothStore((state) => state.updateSticker);
	const toggleStickerFlipX = useBoothStore((state) => state.toggleStickerFlipX);
	const bringStickerToFront = useBoothStore((state) => state.bringStickerToFront);
	const removeSticker = useBoothStore((state) => state.removeSticker);
	const clearStickers = useBoothStore((state) => state.clearStickers);
	const selectSticker = useBoothStore((state) => state.selectSticker);
	const resetSession = useBoothStore((state) => state.resetSession);

	const layout = getLayoutPreset(layoutId);
	const isSuitMode = layoutId === "suit-4-5";
	const activeSuitTemplate = useMemo(
		() =>
			DOOMSDAY_THEME.suitTemplates?.find((template) => template.id === suitId) ??
			DOOMSDAY_THEME.suitTemplate,
		[suitId],
	);
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const share = useShare();
	const [previewOpen, setPreviewOpen] = useState(false);
	const [renderError, setRenderError] = useState<string | null>(null);
	const [renderAttempt, setRenderAttempt] = useState(0);

	const hasAnyPhoto = useMemo(() => slots.some(Boolean), [slots]);

	const faceDragHandlers = useFaceDrag({
		enabled: isSuitMode,
		offsetX: photoTransform.offsetX,
		offsetY: photoTransform.offsetY,
		scale: photoTransform.scale,
		rotation: photoTransform.rotation,
		onUpdate: setPhotoTransform,
	});

	const previewPhotoSrc = useMemo(() => slots.find(Boolean)?.src ?? null, [slots]);

	// Preload theme SVGs once so 1-tap PNG export is instant.
	useEffect(() => {
		void preloadSvgStickers(DOOMSDAY_THEME.stickers);
	}, []);

	// Render live preview base composite (stickers live in the interactive overlay above).
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas || !hasAnyPhoto) return;

		let cancelled = false;
		const controller = new AbortController();
		void renderBoothCanvas({
			theme: DOOMSDAY_THEME,
			layoutId,
			slots,
			frameId,
			filterId,
			titleText,
			stampText,
			showStamp,
			ticketStamp,
			suitId: isSuitMode ? suitId : undefined,
			suitBadge: isSuitMode ? suitBadge : undefined,
			photoTransform: isSuitMode ? photoTransform : undefined,
			includeStickers: false,
			targetCanvas: canvas,
			signal: controller.signal,
		})
			.then(() => {
				if (!cancelled) {
					setRenderError(null);
				}
			})
			.catch((error: unknown) => {
				if (cancelled || (error instanceof DOMException && error.name === "AbortError")) return;
				setRenderError(
					error instanceof Error ? error.message : "Could not render the live studio preview.",
				);
			});

		return () => {
			cancelled = true;
			controller.abort();
		};
	}, [
		hasAnyPhoto,
		layoutId,
		isSuitMode,
		slots,
		frameId,
		filterId,
		titleText,
		stampText,
		showStamp,
		ticketStamp,
		suitId,
		suitBadge,
		photoTransform,
		renderAttempt,
	]);

	const handleRetryRender = useCallback(() => {
		setRenderError(null);
		setRenderAttempt((prev) => prev + 1);
	}, []);

	const handleAddSticker = useCallback(
		(sticker: StickerDefinition) => {
			addSticker(sticker);
		},
		[addSticker],
	);

	const exportParams = useMemo(
		() => ({
			theme: DOOMSDAY_THEME,
			layoutId,
			slots,
			frameId,
			filterId,
			titleText,
			stampText,
			showStamp,
			ticketStamp,
			suitId: isSuitMode ? suitId : undefined,
			suitBadge: isSuitMode ? suitBadge : undefined,
			photoTransform: isSuitMode ? photoTransform : undefined,
			stickers,
		}),
		[
			layoutId,
			isSuitMode,
			slots,
			frameId,
			filterId,
			titleText,
			stampText,
			showStamp,
			ticketStamp,
			suitId,
			suitBadge,
			photoTransform,
			stickers,
		],
	);

	const handleOpenPreview = () => {
		selectSticker(null);
		setPreviewOpen(true);
	};

	const handleShare = useCallback(() => {
		selectSticker(null);
		void share.sharePng(exportParams);
	}, [exportParams, selectSticker, share]);

	const handleShareBlob = useCallback(
		(blob: Blob, options?: ExportBlobOptions) => {
			void share.shareBlob(blob, options);
		},
		[share],
	);

	const exportFooter = (
		<div className="grid w-full grid-cols-[auto_1fr] gap-2.5">
			<Button
				size="lg"
				variant="outline"
				disabled={share.isExporting}
				onClick={handleShare}
				className="booth-tactile h-11 px-4"
			>
				<span className="inline-grid place-items-center">
					<span
						aria-hidden={share.status !== "shared"}
						className={cn(
							"col-start-1 row-start-1 inline-flex items-center gap-2",
							share.status !== "shared" && "invisible",
						)}
					>
						<CheckIcon aria-hidden="true" className="size-4 text-accent-glow" />
						Shared
					</span>
					<span
						aria-hidden={share.status === "shared"}
						className={cn(
							"col-start-1 row-start-1 inline-flex items-center gap-2",
							share.status === "shared" && "invisible",
						)}
					>
						<BoothShareIcon aria-hidden="true" className="size-4" />
						Share
					</span>
				</span>
			</Button>
			<Button
				size="lg"
				disabled={share.isExporting}
				onClick={handleOpenPreview}
				className="booth-tactile h-11 w-full text-sm font-semibold"
			>
				<PrintProofIcon data-icon="inline-start" aria-hidden="true" />
				Preview & Save
			</Button>
		</div>
	);

	if (!hasAnyPhoto) {
		return (
			<EmptyState
				variant="page"
				headingLevel="h1"
				headingId="studio-empty-heading"
				caption="Empty Roll"
				icon={<BoothCameraIcon className="size-6" />}
				title="No Photos Yet"
				description="Your film roll is still empty. Snap a quick shot or drop in a photo to start customizing."
				primaryAction={{
					label: "Open Booth",
					onClick: () => setStep("capture"),
					icon: <BoothCameraIcon data-icon="inline-start" aria-hidden="true" />,
				}}
			/>
		);
	}

	return (
		<section
			aria-labelledby="studio-heading"
			className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-5 sm:px-6 lg:py-6"
		>
			<h1 id="studio-heading" className="sr-only">
				DOOMBOOTH — Step 2: Customize and Export in Studio
			</h1>
			{share.errorMessage ? (
				<Alert variant="destructive">
					<AlertCircleIcon aria-hidden="true" />
					<AlertDescription>{share.errorMessage}</AlertDescription>
				</Alert>
			) : null}

			{/* Main equal-height 2-column Studio workspace (matches Capture rhythm) */}
			<div className="grid flex-1 gap-6 lg:grid-cols-12 lg:items-stretch">
				{/* Left: Clean Darkroom Proof Stage Card */}
				<Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-2 shadow-2xl ring-0 lg:col-span-7">
					{/* Stage Header: Recessed Session Actions left, Live Format Spec right */}
					<div className="flex items-center justify-between gap-2 px-0.5 pb-2">
						<div className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-border/75 bg-background/80 p-1">
							<Tooltip>
								<TooltipTrigger asChild>
									<button
										type="button"
										onClick={() => setStep("capture")}
										className="booth-tactile inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-accent-silver hover:bg-surface-elevated/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									>
										<ArrowLeftIcon aria-hidden="true" className="size-3.5" />
										<span>Retake</span>
									</button>
								</TooltipTrigger>
								<TooltipContent side="bottom">
									Return to Capture & keep current photos
								</TooltipContent>
							</Tooltip>

							<span aria-hidden="true" className="h-4 w-px bg-border/80" />

							<Tooltip>
								<TooltipTrigger asChild>
									<button
										type="button"
										onClick={() => resetSession("capture")}
										className="booth-tactile inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									>
										<RotateCcwIcon aria-hidden="true" className="size-3.5" />
										<span>New Booth</span>
									</button>
								</TooltipTrigger>
								<TooltipContent side="bottom">
									Clear all photos and start a fresh session
								</TooltipContent>
							</Tooltip>
						</div>

						<div className="flex min-w-0 flex-col items-end pr-1 text-right font-mono leading-tight sm:flex-row sm:items-center sm:gap-2 sm:pr-1.5 sm:text-xs">
							<span className="truncate text-[11px] text-foreground uppercase sm:text-xs">
								{layout.name}
							</span>
							<span aria-hidden="true" className="hidden text-border sm:inline">
								/
							</span>
							<span className="text-[10px] text-muted-foreground sm:text-xs">
								{layout.width}×{layout.height} px
							</span>
						</div>
					</div>

					{/* Concentric Matte Obsidian Proof Well: Card(16px) - p-2(8px) = 8px (rounded-lg) */}
					<div className="relative flex min-h-88 flex-1 flex-col items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-[#050807] px-4 py-6 sm:px-6 sm:py-7">
						<div
							style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
							{...faceDragHandlers}
							className={`relative max-h-[58dvh] w-auto max-w-full overflow-hidden bg-[#070a09] ring-1 ring-white/10 lg:max-h-[64dvh] ${isSuitMode ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
						>
							<canvas
								ref={canvasRef}
								width={layout.width}
								height={layout.height}
								aria-label={`Live ${layout.name} photobooth proof`}
								className="block size-full"
							/>
							{!isSuitMode ? (
								<StickerOverlay
									stickers={stickers}
									definitions={DOOMSDAY_THEME.stickers}
									selectedStickerId={selectedStickerId}
									ticketStamp={ticketStamp}
									onUpdateTicketStamp={setTicketStamp}
									onSelect={selectSticker}
									onBringToFront={bringStickerToFront}
									onUpdate={updateSticker}
									onToggleFlipX={toggleStickerFlipX}
									onRemove={removeSticker}
								/>
							) : null}
						</div>

						{renderError ? (
							<ErrorState
								variant="panel"
								caption="Glitch"
								title="Couldn't Load Preview"
								description="Give it another try or head back to retake your shots."
								primaryAction={{
									label: "Try Again",
									onClick: handleRetryRender,
									icon: <RefreshCwIcon data-icon="inline-start" aria-hidden="true" />,
								}}
								secondaryAction={{
									label: "Back to Capture",
									onClick: () => setStep("capture"),
								}}
								className="absolute inset-0 z-20"
							/>
						) : null}
					</div>

					{/* Minimal Proof Footer Bar (keeps Left Stage purely preview-focused) */}
					<div className="flex h-10 items-center justify-between gap-2 px-1.5 pt-2 text-xs text-muted-foreground">
						<span className="truncate">
							{isSuitMode
								? "Drag to align · Pinch to zoom & tilt"
								: stickers.length > 0 || ticketStamp.enabled
									? "Drag stickers or ticket to move · Corner handle to scale & rotate"
									: "Exact print proof — exports at full resolution"}
						</span>
						<span className="shrink-0 font-mono text-[11px] text-accent-silver/80">
							{!isSuitMode && stickers.length > 0
								? `${stickers.length} sticker${stickers.length > 1 ? "s" : ""}`
								: "PNG · 100% LOCAL"}
						</span>
					</div>
				</Card>

				{/* Right: Equal-Height Studio Tool Dock (or Focused Suit Up Inspector in Suit Up mode) */}
				<div className="flex flex-col lg:col-span-5">
					{isSuitMode ? (
						<SuitUpInspector
							suitTemplate={activeSuitTemplate}
							suitTemplates={DOOMSDAY_THEME.suitTemplates}
							suitBadge={suitBadge}
							onSelectSuit={setSuitId}
							onSelectSuitBadge={setSuitBadge}
							photoTransform={photoTransform}
							onUpdateTransform={setPhotoTransform}
							onResetTransform={resetPhotoTransform}
							footer={exportFooter}
						/>
					) : (
						<StudioToolDock
							theme={DOOMSDAY_THEME}
							frameId={frameId}
							filterId={filterId}
							titleText={titleText}
							stampText={stampText}
							showStamp={showStamp}
							ticketStamp={ticketStamp}
							stickerCount={stickers.length}
							previewPhotoSrc={previewPhotoSrc}
							onSelectFrame={setFrameId}
							onSelectFilter={setFilterId}
							onAddSticker={handleAddSticker}
							onClearStickers={clearStickers}
							onChangeTitleText={setTitleText}
							onChangeStampText={setStampText}
							onToggleShowStamp={setShowStamp}
							onUpdateTicketStamp={setTicketStamp}
							footer={exportFooter}
						/>
					)}
				</div>
			</div>

			<ExportPreviewDialog
				open={previewOpen}
				onOpenChange={setPreviewOpen}
				layout={layout}
				exportParams={exportParams}
				shareStatus={share.status}
				isSharing={share.isExporting}
				onDownloadBlob={share.downloadBlob}
				onShareBlob={handleShareBlob}
			/>
		</section>
	);
}
