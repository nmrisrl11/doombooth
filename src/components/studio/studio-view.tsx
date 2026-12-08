import {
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
						<CheckIcon aria-hidden="true" className="text-accent-glow" />
						Shared
					</>
				) : (
					<>
						<Share2Icon aria-hidden="true" />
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
						<LoaderCircleIcon aria-hidden="true" className="animate-spin" />
						Exporting...
					</>
				) : status === "saved" ? (
					<>
						<CheckIcon aria-hidden="true" />
						Saved PNG
					</>
				) : (
					<>
						<DownloadIcon aria-hidden="true" />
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
						<ArrowLeftIcon aria-hidden="true" />
						Retake Photos
					</Button>
					<Button
						size="sm"
						variant="ghost"
						onClick={() => resetSession("capture")}
						className="booth-tactile text-muted-foreground hover:text-foreground"
					>
						<RotateCcwIcon aria-hidden="true" />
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
				<p
					role="alert"
					className="rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2 text-xs text-destructive"
				>
					{share.errorMessage}
				</p>
			) : null}

			{/* Main 2-column Studio workspace */}
			<div className="grid flex-1 items-start gap-6 lg:grid-cols-12">
				{/* Left: Borderless Floating Interactive Canvas Stage */}
				<div className="relative flex flex-col items-center justify-center lg:col-span-7">
					<div className="mb-2.5 flex w-full max-w-lg items-center justify-between text-xs text-muted-foreground">
						<span className="font-mono text-accent-silver">
							{layout.name} · {layout.width}×{layout.height}
						</span>
						<span>
							{stickers.length > 0 ? "Drag or rotate stickers" : "Pick a frame, filter, or sticker"}
						</span>
					</div>

					<div
						style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
						className="relative max-h-[60dvh] w-auto max-w-full overflow-hidden rounded-xl border border-accent-silver/25 bg-[#070a09] shadow-[0_24px_64px_rgba(0,0,0,0.75)] lg:max-h-[68dvh]"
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
				<div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:col-span-5">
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
					<div className="grid grid-cols-2 gap-2.5 lg:hidden">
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
