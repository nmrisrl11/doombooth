import {
	AlertCircleIcon,
	ArrowRightIcon,
	CameraIcon,
	CameraOffIcon,
	FlipHorizontal2Icon,
	RefreshCwIcon,
	ShieldCheckIcon,
	SwitchCameraIcon,
	TimerIcon,
	Trash2Icon,
	UploadIcon,
	XIcon,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { LayoutSelector } from "@/components/capture/layout-selector";
import { SlotStrip } from "@/components/capture/slot-strip";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { filesToCapturedPhotos } from "@/lib/image-upload";
import { getLayoutPreset } from "@/lib/layouts";
import { cn } from "@/lib/utils";
import { useBoothStore } from "@/store/booth-store";
import type { LayoutId } from "@/themes/types";

export type CaptureInputMode = "camera" | "upload";
type CountdownOption = 0 | 3 | 5;
type CapturePace = "manual" | "auto";

const COUNTDOWN_OPTIONS: readonly CountdownOption[] = [0, 3, 5];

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
	const [rawActiveSlotIndex, setActiveSlotIndex] = useState<number>(0);
	const activeSlotIndex = rawActiveSlotIndex < preset.slotCount ? rawActiveSlotIndex : 0;
	const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null);
	const [isCapturingSequence, setIsCapturingSequence] = useState(false);
	const [isFlashing, setIsFlashing] = useState(false);
	const [statusAnnouncement, setStatusAnnouncement] = useState("");
	const [uploadError, setUploadError] = useState<string | null>(null);
	const [isDraggingFiles, setIsDraggingFiles] = useState(false);

	const bulkFileInputId = useId();
	const bulkFileInputRef = useRef<HTMLInputElement | null>(null);
	const singleReplaceInputRef = useRef<HTMLInputElement | null>(null);
	const replaceTargetIndexRef = useRef<number>(0);

	// Track all pending timeouts & sequence cancellation cleanly for unmount/cancel safety.
	const sequenceTokenRef = useRef(0);
	const activeTimersRef = useRef<Set<number>>(new Set());

	const clearAllTimers = useCallback(() => {
		for (const timerId of activeTimersRef.current) {
			window.clearTimeout(timerId);
		}
		activeTimersRef.current.clear();
	}, []);

	const waitMs = useCallback((ms: number, token: number): Promise<boolean> => {
		return new Promise((resolve) => {
			if (sequenceTokenRef.current !== token) {
				resolve(false);
				return;
			}
			const timerId = window.setTimeout(() => {
				activeTimersRef.current.delete(timerId);
				resolve(sequenceTokenRef.current === token);
			}, ms);
			activeTimersRef.current.add(timerId);
		});
	}, []);

	const cancelSequence = useCallback(() => {
		sequenceTokenRef.current += 1;
		clearAllTimers();
		setIsCapturingSequence(false);
		setCountdownRemaining(null);
		setIsFlashing(false);
		setStatusAnnouncement("Capture sequence cancelled.");
	}, [clearAllTimers]);

	// Clean up timers on unmount.
	useEffect(() => {
		return () => {
			sequenceTokenRef.current += 1;
			clearAllTimers();
		};
	}, [clearAllTimers]);

	// Allow Escape key to cancel an in-progress countdown sequence.
	useEffect(() => {
		if (!isCapturingSequence) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				cancelSequence();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isCapturingSequence, cancelSequence]);

	const camera = useCamera({ enabled: mode === "camera" });

	const handleLayoutChange = useCallback(
		(nextLayoutId: LayoutId) => {
			if (isCapturingSequence) return;
			setLayoutId(nextLayoutId);
			setActiveSlotIndex(0);
			setUploadError(null);
		},
		[isCapturingSequence, setLayoutId],
	);

	const handleModeChange = useCallback(
		(nextMode: CaptureInputMode) => {
			if (nextMode === mode) return;
			if (isCapturingSequence) {
				cancelSequence();
			}
			setUploadError(null);
			setMode(nextMode);
		},
		[mode, isCapturingSequence, cancelSequence],
	);

	const triggerFlash = useCallback(() => {
		setIsFlashing(true);
		const timerId = window.setTimeout(() => {
			activeTimersRef.current.delete(timerId);
			setIsFlashing(false);
		}, 190);
		activeTimersRef.current.add(timerId);
	}, []);

	const runCaptureSequence = useCallback(async () => {
		if (camera.status !== "ready" || isCapturingSequence) return;

		// Manual mode snaps only the active slot; Auto mode sequences through all remaining empty slots.
		const emptyIndices: number[] = [];
		for (let i = 0; i < preset.slotCount; i++) {
			const idx = (activeSlotIndex + i) % preset.slotCount;
			if (!slots[idx]) {
				emptyIndices.push(idx);
			}
		}
		const isAutoSequence = capturePace === "auto" && preset.slotCount > 1;
		const targets = isAutoSequence && emptyIndices.length > 0 ? emptyIndices : [activeSlotIndex];

		const token = ++sequenceTokenRef.current;
		setIsCapturingSequence(true);

		for (let stepIdx = 0; stepIdx < targets.length; stepIdx++) {
			const targetSlot = targets[stepIdx];
			setActiveSlotIndex(targetSlot);

			if (countdownSeconds > 0) {
				for (let sec = countdownSeconds; sec >= 1; sec--) {
					if (sequenceTokenRef.current !== token) return;
					setCountdownRemaining(sec);
					setStatusAnnouncement(`Capturing slot ${targetSlot + 1} in ${sec}`);
					const ok = await waitMs(1000, token);
					if (!ok) return;
				}
			}

			if (sequenceTokenRef.current !== token) return;
			setCountdownRemaining(null);
			triggerFlash();

			const photo = await camera.captureFrame();
			if (sequenceTokenRef.current !== token) return;

			if (photo) {
				setSlotPhoto(targetSlot, photo);
				setStatusAnnouncement(`Captured slot ${targetSlot + 1} of ${preset.slotCount}.`);

				// In manual mode, auto-advance focus to the next empty slot for effortless single-shot pacing.
				if (!isAutoSequence && preset.slotCount > 1) {
					for (let offset = 1; offset < preset.slotCount; offset++) {
						const candidate = (targetSlot + offset) % preset.slotCount;
						if (!slots[candidate]) {
							setActiveSlotIndex(candidate);
							break;
						}
					}
				}
			}

			// Brief beat between sequential multi-slot snaps so the user can pose.
			if (stepIdx < targets.length - 1) {
				const ok = await waitMs(550, token);
				if (!ok) return;
			}
		}

		if (sequenceTokenRef.current === token) {
			setIsCapturingSequence(false);
			setCountdownRemaining(null);
		}
	}, [
		camera,
		isCapturingSequence,
		preset.slotCount,
		activeSlotIndex,
		slots,
		capturePace,
		countdownSeconds,
		waitMs,
		triggerFlash,
		setSlotPhoto,
	]);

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

	const handleDrop = useCallback(
		(event: React.DragEvent<HTMLDivElement>) => {
			event.preventDefault();
			setIsDraggingFiles(false);
			if (event.dataTransfer.files.length > 0) {
				void handleBulkUploadFiles(event.dataTransfer.files);
			}
		},
		[handleBulkUploadFiles],
	);

	return (
		<section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
			{/* Screen-reader live region for countdown & capture feedback */}
			<div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
				{statusAnnouncement}
			</div>

			{/* Unified full-width Format Bar: Format ToggleGroup left, live canvas spec right */}
			<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/85 p-1.5">
				<LayoutSelector
					value={layoutId}
					disabled={isCapturingSequence}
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
									<CameraIcon aria-hidden="true" />
									<span>Live Camera</span>
								</TabsTrigger>
								<TabsTrigger
									value="upload"
									className="booth-tactile h-full rounded-lg border border-transparent px-3.5 text-xs font-medium text-muted-foreground hover:text-foreground data-active:border-white/15 data-active:bg-surface-elevated data-active:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-none [&[data-state=active]_svg]:text-accent-glow"
								>
									<UploadIcon aria-hidden="true" />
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
										disabled={isCapturingSequence}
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
						<>
							<div className="relative min-h-72 w-full flex-1 overflow-hidden rounded-xl border border-border/60 bg-[#050807] sm:min-h-88">
								<video
									ref={camera.videoRef}
									playsInline
									muted
									autoPlay
									className={cn(
										"absolute inset-0 size-full object-cover transition-opacity duration-200",
										camera.mirrored && "-scale-x-100",
										camera.status === "ready" ? "opacity-100" : "opacity-0",
									)}
								/>

								{/* Clean Tactical Corner HUD Ticks */}
								<div aria-hidden="true" className="pointer-events-none absolute inset-3.5">
									<span className="absolute top-0 left-0 size-4 border-t-2 border-l-2 border-accent-glow/75" />
									<span className="absolute top-0 right-0 size-4 border-t-2 border-r-2 border-accent-glow/75" />
									<span className="absolute bottom-0 left-0 size-4 border-b-2 border-l-2 border-accent-glow/75" />
									<span className="absolute right-0 bottom-0 size-4 border-r-2 border-b-2 border-accent-glow/75" />
								</div>

								{/* Countdown numeral overlay */}
								{countdownRemaining !== null ? (
									<div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/35">
										<span className="font-display text-7xl font-extrabold text-foreground drop-shadow-[0_0_24px_rgba(34,197,94,0.75)] sm:text-8xl">
											{countdownRemaining}
										</span>
									</div>
								) : null}

								{/* Brief 180ms shutter flash */}
								{isFlashing ? (
									<div
										aria-hidden="true"
										className="booth-shutter-flash pointer-events-none absolute inset-0"
									/>
								) : null}

								{/* Loading / Error / Permission fallback overlay */}
								{camera.status !== "ready" ? (
									<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface/95 p-6 text-center">
										{camera.status === "requesting" ? (
											<>
												<CameraIcon
													aria-hidden="true"
													className="size-8 animate-pulse text-accent-glow"
												/>
												<p className="text-sm font-medium text-foreground">
													Starting camera viewfinder...
												</p>
												<p className="max-w-xs text-xs text-muted-foreground">
													Allow camera permission in your browser to snap photos directly.
												</p>
											</>
										) : (
											<>
												<CameraOffIcon aria-hidden="true" className="size-8 text-destructive" />
												<p className="max-w-sm text-sm font-medium text-foreground">
													{camera.errorMessage ??
														"Camera access is blocked. Allow camera access or upload a photo."}
												</p>
												<div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
													<Button
														size="sm"
														variant="outline"
														onClick={camera.retry}
														className="booth-tactile"
													>
														<RefreshCwIcon data-icon="inline-start" aria-hidden="true" />
														Retry Camera
													</Button>
													<Button
														size="sm"
														onClick={() => handleModeChange("upload")}
														className="booth-tactile"
													>
														<UploadIcon data-icon="inline-start" aria-hidden="true" />
														Upload Photo
													</Button>
												</div>
											</>
										)}
									</div>
								) : null}
							</div>

							{/* Mathematically Centered 3-Column Camera Control Deck */}
							<div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-0.5 pt-2.5 pb-1">
								{/* Left: Recessed Timer Well */}
								<div className="inline-flex h-10 w-fit items-center gap-1 justify-self-start rounded-xl border border-border/75 bg-background/80 p-1">
									<TimerIcon
										aria-hidden="true"
										className={cn(
											"ml-1.5 hidden size-3.5 transition-colors sm:block",
											countdownSeconds > 0 ? "text-accent-glow" : "text-muted-foreground",
										)}
									/>
									<ToggleGroup
										type="single"
										size="sm"
										spacing={1}
										value={String(countdownSeconds)}
										disabled={isCapturingSequence}
										aria-label="Shutter countdown timer"
										onValueChange={(nextValue) => {
											if (nextValue) {
												setCountdownSeconds(Number(nextValue) as CountdownOption);
											}
										}}
									>
										{COUNTDOWN_OPTIONS.map((sec) => (
											<ToggleGroupItem
												key={sec}
												value={String(sec)}
												className="booth-tactile h-8 rounded-lg border border-transparent px-2.5 font-mono text-xs text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
											>
												{sec === 0 ? "Off" : `${sec}s`}
											</ToggleGroupItem>
										))}
									</ToggleGroup>
								</div>

								{/* Center: Dead-Center Tactile Shutter Button */}
								<div className="flex items-center justify-center justify-self-center">
									{isCapturingSequence ? (
										<Button
											variant="destructive"
											size="lg"
											onClick={cancelSequence}
											className="booth-tactile h-12 rounded-full px-5"
										>
											<XIcon data-icon="inline-start" aria-hidden="true" />
											Cancel
										</Button>
									) : (
										<button
											type="button"
											disabled={camera.status !== "ready"}
											onClick={() => void runCaptureSequence()}
											aria-label={
												capturePace === "auto" &&
												preset.slotCount > 1 &&
												filledCount < preset.slotCount
													? `Auto-snap ${preset.slotCount - filledCount} remaining photo${preset.slotCount - filledCount > 1 ? "s" : ""}`
													: slots[activeSlotIndex]
														? `Retake slot ${activeSlotIndex + 1}`
														: `Snap slot ${activeSlotIndex + 1}`
											}
											className="booth-tactile group relative flex size-15 items-center justify-center rounded-full border-[3px] border-accent-silver bg-background p-1.5 shadow-[0_0_24px_rgba(22,163,74,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
										>
											<span className="size-full rounded-full bg-primary transition-colors duration-150 group-hover:bg-primary/90" />
										</button>
									)}
								</div>

								{/* Right: Matching Recessed Camera Well (Mirror & Switch) */}
								<div className="inline-flex h-10 w-fit items-center gap-1 justify-self-end rounded-xl border border-border/75 bg-background/80 p-1">
									<Tooltip>
										<TooltipTrigger asChild>
											<button
												type="button"
												disabled={isCapturingSequence || camera.status !== "ready"}
												onClick={camera.toggleMirror}
												aria-label={
													camera.mirrored ? "Disable mirror preview" : "Enable mirror preview"
												}
												aria-pressed={camera.mirrored}
												className={cn(
													"booth-tactile inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 sm:px-3",
													camera.mirrored
														? "border-white/15 bg-surface-elevated text-foreground"
														: "border-transparent text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground",
												)}
											>
												<FlipHorizontal2Icon
													aria-hidden="true"
													className={cn("size-3.5", camera.mirrored && "text-accent-glow")}
												/>
												<span className="hidden sm:inline">Mirror</span>
											</button>
										</TooltipTrigger>
										<TooltipContent side="top">
											{camera.mirrored ? "Mirror preview is on" : "Mirror preview is off"}
										</TooltipContent>
									</Tooltip>

									<span aria-hidden="true" className="h-4 w-px bg-border/80" />

									<Tooltip>
										<TooltipTrigger asChild>
											<button
												type="button"
												disabled={isCapturingSequence || camera.status !== "ready"}
												onClick={camera.toggleFacingMode}
												aria-label="Switch front or rear camera"
												className="booth-tactile inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-accent-silver hover:bg-surface-elevated/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 sm:px-3"
											>
												<SwitchCameraIcon aria-hidden="true" className="size-3.5" />
												<span className="hidden sm:inline">Switch</span>
											</button>
										</TooltipTrigger>
										<TooltipContent side="top">Switch front / rear camera</TooltipContent>
									</Tooltip>
								</div>
							</div>
						</>
					) : (
						/* Upload Dropzone Mode: matches Camera card height seamlessly */
						<>
							<div
								onDragOver={(event) => {
									event.preventDefault();
									setIsDraggingFiles(true);
								}}
								onDragLeave={() => setIsDraggingFiles(false)}
								onDrop={handleDrop}
								className={cn(
									"relative flex min-h-72 flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed p-8 text-center transition-colors duration-150 sm:min-h-88",
									isDraggingFiles
										? "border-primary bg-primary/10"
										: "border-border/80 bg-background/75 hover:border-accent-silver/40",
								)}
							>
								<div
									aria-hidden="true"
									className="booth-halftone pointer-events-none absolute inset-0 opacity-35"
								/>

								<div className="relative z-10 flex flex-col items-center">
									<div className="mb-4 flex size-13 items-center justify-center rounded-xl border border-border bg-surface-elevated text-accent-glow">
										<UploadIcon aria-hidden="true" className="size-6" />
									</div>

									<h2 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
										Upload{" "}
										{preset.slotCount > 1 ? `up to ${preset.slotCount} photos` : "your photo"}
									</h2>
									<p className="mt-2 max-w-sm text-sm text-muted-foreground">
										Drop images here or browse your device gallery to fill your film roll.
									</p>

									<label htmlFor={bulkFileInputId} className="sr-only">
										Choose photos to upload
									</label>
									<input
										id={bulkFileInputId}
										ref={bulkFileInputRef}
										type="file"
										accept="image/*"
										multiple={preset.slotCount > 1}
										onChange={(event) => {
											if (event.target.files && event.target.files.length > 0) {
												void handleBulkUploadFiles(event.target.files);
												event.target.value = "";
											}
										}}
										className="sr-only"
									/>

									<Button
										size="lg"
										onClick={() => bulkFileInputRef.current?.click()}
										className="booth-tactile mt-6"
									>
										<UploadIcon data-icon="inline-start" aria-hidden="true" />
										Choose {preset.slotCount > 1 ? "Photos" : "Photo"}
									</Button>

									{uploadError ? (
										<Alert variant="destructive" className="mt-5 max-w-sm">
											<AlertCircleIcon aria-hidden="true" />
											<AlertDescription>{uploadError}</AlertDescription>
										</Alert>
									) : null}
								</div>
							</div>

							{/* Matching bottom footer strip so Camera & Upload modes share identical geometry */}
							<div className="flex h-15 items-center justify-between gap-2 px-2 pt-2.5 pb-1 text-xs text-muted-foreground">
								<span className="inline-flex items-center gap-1.5">
									<ShieldCheckIcon aria-hidden="true" className="size-3.5 text-accent-silver" />
									<span>Processed 100% locally in your browser</span>
								</span>
								<span className="hidden font-mono text-[11px] text-accent-silver/80 sm:inline">
									PNG · JPG · WEBP
								</span>
							</div>
						</>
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
										disabled={isCapturingSequence}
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
							disabled={isCapturingSequence}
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
							disabled={!isReadyForStudio || isCapturingSequence}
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
