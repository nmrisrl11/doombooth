import {
	ArrowLeftIcon,
	CheckIcon,
	DownloadIcon,
	LoaderCircleIcon,
	RotateCcwIcon,
	Share2Icon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { StickerOverlay } from "@/components/studio/sticker-overlay";
import { StudioToolDock } from "@/components/studio/studio-tool-dock";
import { Button } from "@/components/ui/button";
import { useShare } from "@/hooks/use-share";
import { getLayoutPreset } from "@/lib/layouts";
import { renderBoothCanvas } from "@/lib/renderer";
import { preloadSvgStickers } from "@/lib/svg-loader";
import { useBoothStore } from "@/store/booth-store";
import { DOOMSDAY_THEME } from "@/themes/doomsday";
import type { StickerDefinition } from "@/themes/types";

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
		<section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
			{/* Top Studio action strip */}
			<div className="flex flex-wrap items-center justify-between gap-3">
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

				<div className="flex items-center gap-2">
					<Button
						size="sm"
						variant="outline"
						disabled={share.isExporting}
						onClick={handleShare}
						className="booth-tactile"
					>
						{share.status === "shared" ? (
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
						size="sm"
						disabled={share.isExporting}
						onClick={handleDownload}
						className="booth-tactile"
					>
						{share.isExporting ? (
							<>
								<LoaderCircleIcon aria-hidden="true" className="animate-spin" />
								Exporting...
							</>
						) : share.status === "saved" ? (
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
			<div className="grid flex-1 items-start gap-6 lg:grid-cols-[1.25fr_minmax(320px,420px)]">
				{/* Left: Centered Interactive Canvas Stage */}
				<div className="relative flex flex-col items-center justify-center rounded-2xl border border-border bg-surface/60 p-4 sm:p-6">
					<div className="mb-3 flex w-full items-center justify-between text-xs text-muted-foreground">
						<span className="font-mono text-accent-silver">
							{layout.name.toUpperCase()} · {layout.width}×{layout.height}px
						</span>
						<span>
							{stickers.length > 0
								? "Drag stickers or use corner handle"
								: "Add stickers from the dock"}
						</span>
					</div>

					<div
						style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
						className="relative max-h-[64dvh] w-auto max-w-full overflow-hidden rounded-xl border border-accent-silver/25 bg-[#070a09] shadow-[0_24px_64px_rgba(0,0,0,0.72)] lg:max-h-[72dvh]"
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
				<div className="flex flex-col gap-4">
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

					{/* Bottom full-width Export CTA for thumb reach on mobile */}
					<div className="grid grid-cols-2 gap-2.5 lg:hidden">
						<Button
							size="lg"
							variant="outline"
							disabled={share.isExporting}
							onClick={handleShare}
							className="booth-tactile h-11"
						>
							<Share2Icon aria-hidden="true" />
							Share
						</Button>
						<Button
							size="lg"
							disabled={share.isExporting}
							onClick={handleDownload}
							className="booth-tactile h-11"
						>
							<DownloadIcon aria-hidden="true" />
							Save Image
						</Button>
					</div>
				</div>
			</div>
		</section>
	);
}
