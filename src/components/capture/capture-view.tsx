import { ArrowRightIcon, Trash2Icon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { CameraStage } from "@/components/capture/camera-stage";
import { LayoutSelector } from "@/components/capture/layout-selector";
import { SlotStrip } from "@/components/capture/slot-strip";
import { UploadDropzone } from "@/components/capture/upload-dropzone";
import { BoothCameraIcon, UploadTrayIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCamera } from "@/hooks/use-camera";
import {
	type CapturePace,
	type CountdownOption,
	useCaptureSequence,
} from "@/hooks/use-capture-sequence";
import {
	readSfxMutedPreference,
	unlockBoothAudio,
	writeSfxMutedPreference,
} from "@/lib/booth-audio";
import { filesToCapturedPhotos } from "@/lib/image-upload";
import { getLayoutPreset } from "@/lib/layouts";
import { cn } from "@/lib/utils";
import { useBoothStore } from "@/store/booth-store";
import type { LayoutId } from "@/themes/types";

export type CaptureInputMode = "camera" | "upload";

interface CaptureViewProps {
	readonly initialMode?: CaptureInputMode;
}

export function CaptureView({ initialMode = "camera" }: CaptureViewProps) {
	const layoutId = useBoothStore((state) => state.layoutId);
	const slots = useBoothStore((state) => state.slots);
	const setLayoutId = useBoothStore((state) => state.setLayoutId);
	const setSlotPhoto = useBoothStore((state) => state.setSlotPhoto);
	const clearSlotPhoto = useBoothStore((state) => state.clearSlotPhoto);
	const clearAllPhotos = useBoothStore((state) => state.clearAllPhotos);
	const setStep = useBoothStore((state) => state.setStep);

	const preset = getLayoutPreset(layoutId);
	const filledCount = slots.filter(Boolean).length;
	const isReadyForStudio = filledCount === preset.slotCount;

	const [mode, setMode] = useState<CaptureInputMode>(initialMode);
	const [capturePace, setCapturePace] = useState<CapturePace>("manual");
	const [countdownSeconds, setCountdownSeconds] = useState<CountdownOption>(3);
	const [sfxMuted, setSfxMuted] = useState<boolean>(readSfxMutedPreference);
	const [rawActiveSlotIndex, setActiveSlotIndex] = useState<number>(0);
	const activeSlotIndex = rawActiveSlotIndex < preset.slotCount ? rawActiveSlotIndex : 0;
	const [statusAnnouncement, setStatusAnnouncement] = useState("");
	const [uploadError, setUploadError] = useState<string | null>(null);

	const singleReplaceInputRef = useRef<HTMLInputElement | null>(null);
	const replaceTargetIndexRef = useRef<number>(0);

	const camera = useCamera({ enabled: mode === "camera" });

	const sequence = useCaptureSequence({
		cameraStatus: camera.status,
		slotCount: preset.slotCount,
		slots,
		activeSlotIndex,
		capturePace,
		countdownSeconds,
		sfxMuted,
		captureFrame: camera.captureFrame,
		onSetActiveSlotIndex: setActiveSlotIndex,
		onSetSlotPhoto: setSlotPhoto,
		onAnnounce: setStatusAnnouncement,
	});

	const handleLayoutChange = useCallback(
		(nextLayoutId: LayoutId) => {
			if (sequence.isCapturingSequence) return;
			setLayoutId(nextLayoutId);
			setActiveSlotIndex(0);
			setUploadError(null);
		},
		[sequence.isCapturingSequence, setLayoutId],
	);

	const handleModeChange = useCallback(
		(nextMode: CaptureInputMode) => {
			if (nextMode === mode) return;
			if (sequence.isCapturingSequence) {
				sequence.cancelSequence();
			}
			setUploadError(null);
			setMode(nextMode);
		},
		[mode, sequence],
	);

	const handleSwitchToUpload = useCallback(() => {
		handleModeChange("upload");
	}, [handleModeChange]);

	const handleRunSequence = useCallback(() => {
		void sequence.runCaptureSequence();
	}, [sequence]);

	const handleToggleSfxMuted = useCallback(() => {
		const nextMuted = !sfxMuted;
		setSfxMuted(nextMuted);
		writeSfxMutedPreference(nextMuted);
		if (!nextMuted) {
			unlockBoothAudio();
		}
	}, [sfxMuted]);

	const handleBulkUploadFiles = useCallback(
		async (files: FileList | File[]) => {
			setUploadError(null);
			const remainingEmptyIndices: number[] = [];
			for (let i = 0; i < preset.slotCount; i++) {
				const idx = (activeSlotIndex + i) % preset.slotCount;
				if (!slots[idx]) {
					remainingEmptyIndices.push(idx);
				}
			}

			// If all slots are already filled, overwrite starting at activeSlotIndex.
			const targetIndices =
				remainingEmptyIndices.length > 0
					? remainingEmptyIndices
					: Array.from(
							{ length: preset.slotCount },
							(_, i) => (activeSlotIndex + i) % preset.slotCount,
						);

			const photos = await filesToCapturedPhotos(files, targetIndices.length);
			if (photos.length === 0) {
				setUploadError("Please choose valid image files (PNG, JPG, or WebP).");
				return;
			}

			for (let i = 0; i < photos.length; i++) {
				setSlotPhoto(targetIndices[i], photos[i]);
			}

			const lastFilled = targetIndices[photos.length - 1];
			setActiveSlotIndex((lastFilled + 1) % preset.slotCount);
			setStatusAnnouncement(`Uploaded ${photos.length} photo${photos.length > 1 ? "s" : ""}.`);
		},
		[preset.slotCount, activeSlotIndex, slots, setSlotPhoto],
	);

	const handleUploadFiles = useCallback(
		(files: FileList | File[]) => {
			void handleBulkUploadFiles(files);
		},
		[handleBulkUploadFiles],
	);

	const handleReplaceSlotClick = useCallback((index: number) => {
		replaceTargetIndexRef.current = index;
		setActiveSlotIndex(index);
		singleReplaceInputRef.current?.click();
	}, []);

	const handleSingleReplaceChange = useCallback(
		async (event: React.ChangeEvent<HTMLInputElement>) => {
			const files = event.target.files;
			if (!files || files.length === 0) return;
			setUploadError(null);
			const photos = await filesToCapturedPhotos(files, 1);
			event.target.value = "";
			if (photos.length === 0) {
				setUploadError("Could not read that image. Try another photo.");
				return;
			}
			setSlotPhoto(replaceTargetIndexRef.current, photos[0]);
			setStatusAnnouncement(`Updated slot ${replaceTargetIndexRef.current + 1}.`);
		},
		[setSlotPhoto],
	);

	const handleClearSlot = useCallback(
		(index: number) => {
			clearSlotPhoto(index);
			setActiveSlotIndex(index);
		},
		[clearSlotPhoto],
	);

	return (
		<section
			aria-labelledby="capture-heading"
			className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8"
		>
			<h1 id="capture-heading" className="sr-only">
				DOOMBOOTH — Step 1: Capture or Upload Photos
			</h1>
			{/* Screen-reader live region for countdown & capture feedback */}
			<div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
				{statusAnnouncement}
			</div>

			{/* Unified full-width Format Bar: Format ToggleGroup left, live canvas spec right */}
			<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/85 p-1.5">
				<LayoutSelector
					value={layoutId}
					disabled={sequence.isCapturingSequence}
					onChange={handleLayoutChange}
				/>

				<div className="hidden items-center gap-2.5 pr-3 font-mono text-xs lg:flex">
					<span className="text-foreground uppercase">{preset.name}</span>
					<span aria-hidden="true" className="text-border">
						/
					</span>
					<span className="text-muted-foreground">
						{preset.width}×{preset.height} px
					</span>
				</div>
			</div>

			{/* Main equal-height 2-column stage: Capture/Upload Card (left) & Film Roll Card (right) */}
			<div className="grid flex-1 gap-6 lg:grid-cols-12 lg:items-stretch">
				{/* Left: Unified Stage Card with contextual Source Tabs docked inside */}
				<Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-2 shadow-2xl ring-0 lg:col-span-7">
					{/* Stage Header: Source Tabs directly above what they control + live slot indicator */}
					<div className="flex flex-wrap items-center justify-between gap-2 px-0.5 pb-2">
						<Tabs
							value={mode}
							onValueChange={(nextValue) => handleModeChange(nextValue as CaptureInputMode)}
							className="w-full sm:w-auto"
						>
							<TabsList className="grid w-full grid-cols-2 rounded-xl border border-border/75 bg-background/80 p-1 group-data-horizontal/tabs:h-10 sm:w-auto">
								<TabsTrigger
									value="camera"
									className="booth-tactile h-full rounded-lg border border-transparent px-3.5 text-xs font-medium text-muted-foreground hover:text-foreground data-active:border-white/15 data-active:bg-surface-elevated data-active:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-none [&[data-state=active]_svg]:text-accent-glow"
								>
									<BoothCameraIcon aria-hidden="true" />
									<span>Live Camera</span>
								</TabsTrigger>
								<TabsTrigger
									value="upload"
									className="booth-tactile h-full rounded-lg border border-transparent px-3.5 text-xs font-medium text-muted-foreground hover:text-foreground data-active:border-white/15 data-active:bg-surface-elevated data-active:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-none [&[data-state=active]_svg]:text-accent-glow"
								>
									<UploadTrayIcon aria-hidden="true" />
									<span>Upload Photo</span>
								</TabsTrigger>
							</TabsList>
						</Tabs>

						<div className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
							{mode === "camera" && preset.slotCount > 1 ? (
								<div className="inline-flex h-10 items-center rounded-xl border border-border/75 bg-background/80 p-1">
									<ToggleGroup
										type="single"
										size="sm"
										spacing={1}
										value={capturePace}
										disabled={sequence.isCapturingSequence}
										aria-label="Capture pace mode"
										onValueChange={(nextValue) => {
											if (nextValue) {
												setCapturePace(nextValue as CapturePace);
											}
										}}
									>
										<Tooltip>
											<TooltipTrigger asChild>
												<span className="inline-flex">
													<ToggleGroupItem
														value="manual"
														className="booth-tactile h-8 rounded-lg border border-transparent px-2.5 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
													>
														Manual
													</ToggleGroupItem>
												</span>
											</TooltipTrigger>
											<TooltipContent side="bottom">Snap 1 photo per shutter press</TooltipContent>
										</Tooltip>
										<Tooltip>
											<TooltipTrigger asChild>
												<span className="inline-flex">
													<ToggleGroupItem
														value="auto"
														className="booth-tactile h-8 rounded-lg border border-transparent px-2.5 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
													>
														Auto
													</ToggleGroupItem>
												</span>
											</TooltipTrigger>
											<TooltipContent side="bottom">
												Auto-capture all remaining empty slots
											</TooltipContent>
										</Tooltip>
									</ToggleGroup>
								</div>
							) : null}

							<div className="inline-flex items-center gap-2 pr-1.5 font-mono text-[11px] text-accent-silver">
								<span
									aria-hidden="true"
									className={cn(
										"size-2 rounded-full",
										mode === "upload"
											? "bg-accent-glow"
											: camera.status === "ready"
												? "bg-accent-glow"
												: "bg-destructive",
									)}
								/>
								<span>
									SLOT {String(activeSlotIndex + 1).padStart(2, "0")}/
									{String(preset.slotCount).padStart(2, "0")}
								</span>
							</div>
						</div>
					</div>

					{/* Concentric inner viewport: flex-1 stretches smoothly to match Film Roll height */}
					{mode === "camera" ? (
						<CameraStage
							layoutId={layoutId}
							camera={camera}
							slotCount={preset.slotCount}
							filledCount={filledCount}
							activeSlotIndex={activeSlotIndex}
							activeSlotPhoto={slots[activeSlotIndex] ?? null}
							capturePace={capturePace}
							countdownSeconds={countdownSeconds}
							countdownRemaining={sequence.countdownRemaining}
							isCapturingSequence={sequence.isCapturingSequence}
							isFlashing={sequence.isFlashing}
							sfxMuted={sfxMuted}
							onToggleSfxMuted={handleToggleSfxMuted}
							onChangeCountdown={setCountdownSeconds}
							onRunSequence={handleRunSequence}
							onCancelSequence={sequence.cancelSequence}
							onSwitchToUpload={handleSwitchToUpload}
						/>
					) : (
						<UploadDropzone
							slotCount={preset.slotCount}
							uploadError={uploadError}
							onUploadFiles={handleUploadFiles}
						/>
					)}
				</Card>

				{/* Right: Equal-Height Film Roll Card & Continue CTA */}
				<Card className="flex h-full flex-col gap-0 rounded-2xl border border-border/80 bg-card/85 p-0 ring-0 lg:col-span-5">
					<CardHeader className="px-5 pt-5 pb-3">
						<div className="flex items-center justify-between gap-2">
							<CardTitle className="font-display text-xl font-bold tracking-wide text-foreground uppercase">
								Film Roll
							</CardTitle>
							<div className="flex items-center gap-1.5">
								{filledCount > 0 ? (
									<Button
										type="button"
										variant="ghost"
										size="sm"
										disabled={sequence.isCapturingSequence}
										onClick={() => {
											clearAllPhotos();
											setActiveSlotIndex(0);
										}}
										className="booth-tactile h-6 px-2 text-xs text-muted-foreground hover:text-destructive"
									>
										<Trash2Icon data-icon="inline-start" aria-hidden="true" />
										Clear all
									</Button>
								) : null}
								<Badge
									variant={isReadyForStudio ? "default" : "secondary"}
									className="font-mono text-[11px]"
								>
									{filledCount}/{preset.slotCount} READY
								</Badge>
							</div>
						</div>
						<CardDescription className="text-xs text-muted-foreground">
							Tap any slot to set the retake target, or upload directly into a slot.
						</CardDescription>
					</CardHeader>

					<CardContent className="flex-1 px-5 pb-5">
						<SlotStrip
							slots={slots}
							activeIndex={activeSlotIndex}
							disabled={sequence.isCapturingSequence}
							onSelectSlot={setActiveSlotIndex}
							onReplaceSlot={handleReplaceSlotClick}
							onClearSlot={handleClearSlot}
						/>

						{/* Hidden single-slot replacement file input */}
						<input
							ref={singleReplaceInputRef}
							type="file"
							accept="image/*"
							aria-label="Replace selected photo slot"
							onChange={(event) => void handleSingleReplaceChange(event)}
							className="sr-only"
						/>
					</CardContent>

					<Separator />

					<CardFooter className="bg-transparent px-5 py-4">
						<Button
							size="lg"
							disabled={!isReadyForStudio || sequence.isCapturingSequence}
							onClick={() => setStep("studio")}
							className="booth-tactile h-11 w-full text-sm font-semibold"
						>
							<span>
								{isReadyForStudio
									? "Continue to Studio"
									: `Add ${preset.slotCount - filledCount} more photo${preset.slotCount - filledCount > 1 ? "s" : ""}`}
							</span>
							<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
						</Button>
					</CardFooter>
				</Card>
			</div>
		</section>
	);
}
