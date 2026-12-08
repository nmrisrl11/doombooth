import {
	AlertCircleIcon,
	ArrowLeftIcon,
	CheckIcon,
	DownloadIcon,
	LoaderCircleIcon,
	RotateCcwIcon,
	Share2Icon,
} from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef } from "react";
import { StickerOverlay } from "@/components/studio/sticker-overlay";
import { StudioToolDock } from "@/components/studio/studio-tool-dock";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ExportStatus, useShare } from "@/hooks/use-share";
import { getLayoutPreset } from "@/lib/layouts";
import { renderBoothCanvas } from "@/lib/renderer";
import { preloadSvgStickers } from "@/lib/svg-loader";
import { useBoothStore } from "@/store/booth-store";
import { DOOMSDAY_THEME } from "@/themes/doomsday";
import type { StickerDefinition } from "@/themes/types";

interface ExportActionButtonsProps {
	readonly status: ExportStatus;
	readonly isExporting: boolean;
	readonly onShare: () => void;
	readonly onDownload: () => void;
	readonly fullWidth?: boolean;
}

const ExportActionButtons = memo(function ExportActionButtons({
	status,
	isExporting,
	onShare,
	onDownload,
	fullWidth = false,
}: ExportActionButtonsProps) {
	return (
		<>
			<Button
				size={fullWidth ? "lg" : "sm"}
				variant="outline"
				disabled={isExporting}
				onClick={onShare}
				className={fullWidth ? "booth-tactile h-11 w-full" : "booth-tactile"}
			>
				{status === "shared" ? (
					<>
						<CheckIcon data-icon="inline-start" aria-hidden="true" className="text-accent-glow" />
						Shared
					</>
				) : (
					<>
						<Share2Icon data-icon="inline-start" aria-hidden="true" />
						Share
					</>
				)}
			</Button>
			<Button
				size={fullWidth ? "lg" : "sm"}
				disabled={isExporting}
				onClick={onDownload}
				className={fullWidth ? "booth-tactile h-11 w-full" : "booth-tactile"}
			>
				{isExporting ? (
					<>
						<LoaderCircleIcon
							data-icon="inline-start"
							aria-hidden="true"
							className="animate-spin"
						/>
						Exporting...
					</>
				) : status === "saved" ? (
					<>
						<CheckIcon data-icon="inline-start" aria-hidden="true" />
						Saved PNG
					</>
				) : (
					<>
						<DownloadIcon data-icon="inline-start" aria-hidden="true" />
						Save Image
					</>
				)}
			</Button>
		</>
	);
});

export function StudioView() {
	const layoutId = useBoothStore((state) => state.layoutId);
	const slots = useBoothStore((state) => state.slots);
	const frameId = useBoothStore((state) => state.frameId);
	const filterId = useBoothStore((state) => state.filterId);
	const stampText = useBoothStore((state) => state.stampText);
	const showStamp = useBoothStore((state) => state.showStamp);
	const stickers = useBoothStore((state) => state.stickers);
	const selectedStickerId = useBoothStore((state) => state.selectedStickerId);

	const setStep = useBoothStore((state) => state.setStep);
	const setFrameId = useBoothStore((state) => state.setFrameId);
	const setFilterId = useBoothStore((state) => state.setFilterId);
	const setStampText = useBoothStore((state) => state.setStampText);
	const setShowStamp = useBoothStore((state) => state.setShowStamp);
	const addSticker = useBoothStore((state) => state.addSticker);
	const updateSticker = useBoothStore((state) => state.updateSticker);
	const toggleStickerFlipX = useBoothStore((state) => state.toggleStickerFlipX);
	const bringStickerToFront = useBoothStore((state) => state.bringStickerToFront);
	const removeSticker = useBoothStore((state) => state.removeSticker);
	const clearStickers = useBoothStore((state) => state.clearStickers);
	const selectSticker = useBoothStore((state) => state.selectSticker);
	const resetSession = useBoothStore((state) => state.resetSession);

	const layout = getLayoutPreset(layoutId);
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const share = useShare();

	// Preload theme SVGs once so 1-tap PNG export is instant.
	useEffect(() => {
		void preloadSvgStickers(DOOMSDAY_THEME.stickers);
	}, []);

	// Render live preview base composite (stickers live in the interactive overlay above).
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const controller = new AbortController();
		void renderBoothCanvas({
			theme: DOOMSDAY_THEME,
			layoutId,
			slots,
			frameId,
			filterId,
			stampText,
			showStamp,
			includeStickers: false,
			targetCanvas: canvas,
			signal: controller.signal,
		}).catch((error: unknown) => {
			if (error instanceof DOMException && error.name === "AbortError") return;
		});

		return () => {
			controller.abort();
		};
	}, [layoutId, slots, frameId, filterId, stampText, showStamp]);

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
			stampText,
			showStamp,
			stickers,
		}),
		[layoutId, slots, frameId, filterId, stampText, showStamp, stickers],
	);

	const handleDownload = useCallback(() => {
		selectSticker(null);
		void share.downloadPng(exportParams);
	}, [exportParams, selectSticker, share]);

	const handleShare = useCallback(() => {
		selectSticker(null);
		void share.sharePng(exportParams);
	}, [exportParams, selectSticker, share]);

	return (
		<section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 lg:py-6">
			{/* Top Studio action strip */}
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<Button
						size="sm"
						variant="outline"
						onClick={() => setStep("capture")}
						className="booth-tactile"
					>
						<ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
						Retake Photos
					</Button>
					<Button
						size="sm"
						variant="ghost"
						onClick={() => resetSession("capture")}
						className="booth-tactile text-muted-foreground hover:text-foreground"
					>
						<RotateCcwIcon data-icon="inline-start" aria-hidden="true" />
						New Booth
					</Button>
				</div>

				{/* Desktop export actions (mobile uses the thumb-reach bar below the dock) */}
				<div className="hidden items-center gap-2 lg:flex">
					<ExportActionButtons
						status={share.status}
						isExporting={share.isExporting}
						onShare={handleShare}
						onDownload={handleDownload}
					/>
				</div>
			</div>

			{share.errorMessage ? (
				<Alert variant="destructive">
					<AlertCircleIcon aria-hidden="true" />
					<AlertDescription>{share.errorMessage}</AlertDescription>
				</Alert>
			) : null}

			{/* Main 2-column Studio workspace */}
			<div className="grid flex-1 items-start gap-6 lg:grid-cols-12">
				{/* Left: Theatrical Floating Interactive Canvas Stage */}
				<div className="relative flex flex-col items-center overflow-hidden rounded-2xl border border-border/70 bg-card/45 px-4 pt-4 pb-6 lg:col-span-7">
					<div
						aria-hidden="true"
						className="booth-stage-glow pointer-events-none absolute inset-0"
					/>
					<div
						aria-hidden="true"
						className="booth-halftone pointer-events-none absolute inset-0 opacity-35"
					/>

					<div className="relative z-10 mb-3 flex w-full items-center justify-between gap-2 text-xs">
						<Badge variant="secondary" className="font-mono text-[11px] uppercase">
							{layout.name} · {layout.width}×{layout.height}
						</Badge>
						<span className="text-muted-foreground">
							{stickers.length > 0
								? "Drag to move · Corner handle to scale"
								: "Pick a frame, filter, or sticker"}
						</span>
					</div>

					<div
						style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
						className="relative z-10 max-h-[60dvh] w-auto max-w-full overflow-hidden rounded-xl border border-accent-silver/25 bg-[#070a09] shadow-[0_24px_64px_rgba(0,0,0,0.75)] lg:max-h-[68dvh]"
					>
						<canvas
							ref={canvasRef}
							width={layout.width}
							height={layout.height}
							aria-label={`Live ${layout.name} photobooth preview`}
							className="block size-full"
						/>
						<StickerOverlay
							stickers={stickers}
							definitions={DOOMSDAY_THEME.stickers}
							selectedStickerId={selectedStickerId}
							onSelect={selectSticker}
							onBringToFront={bringStickerToFront}
							onUpdate={updateSticker}
							onToggleFlipX={toggleStickerFlipX}
							onRemove={removeSticker}
						/>
					</div>
				</div>

				{/* Right / Bottom: Responsive Studio Tool Dock */}
				<div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:col-span-5">
					<StudioToolDock
						theme={DOOMSDAY_THEME}
						frameId={frameId}
						filterId={filterId}
						stampText={stampText}
						showStamp={showStamp}
						stickerCount={stickers.length}
						onSelectFrame={setFrameId}
						onSelectFilter={setFilterId}
						onAddSticker={handleAddSticker}
						onClearStickers={clearStickers}
						onChangeStampText={setStampText}
						onToggleShowStamp={setShowStamp}
					/>

					{/* Mobile-only thumb-reach Export CTA bar */}
					<div className="booth-safe-bottom grid grid-cols-2 gap-2.5 lg:hidden">
						<ExportActionButtons
							status={share.status}
							isExporting={share.isExporting}
							onShare={handleShare}
							onDownload={handleDownload}
							fullWidth
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
