import {
	ArrowRightIcon,
	CameraIcon,
	CameraOffIcon,
	FlipHorizontal2Icon,
	RefreshCwIcon,
	SwitchCameraIcon,
	TimerIcon,
	Trash2Icon,
	UploadIcon,
	XIcon,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { LayoutSelector } from "@/components/capture/layout-selector";
import { SlotStrip } from "@/components/capture/slot-strip";
import { Button } from "@/components/ui/button";
import { useCamera } from "@/hooks/use-camera";
import { filesToCapturedPhotos } from "@/lib/image-upload";
import { getLayoutPreset } from "@/lib/layouts";
import { cn } from "@/lib/utils";
import { useBoothStore } from "@/store/booth-store";
import type { LayoutId } from "@/themes/types";

export type CaptureInputMode = "camera" | "upload";
type CountdownOption = 0 | 3 | 5;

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

		// Build target queue: remaining empty slots from activeSlotIndex onward, or single active slot retake.
		const emptyIndices: number[] = [];
		for (let i = 0; i < preset.slotCount; i++) {
			const idx = (activeSlotIndex + i) % preset.slotCount;
			if (!slots[idx]) {
				emptyIndices.push(idx);
			}
		}
		const targets = emptyIndices.length > 0 ? emptyIndices : [activeSlotIndex];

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
		<section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
			{/* Screen-reader live region for countdown & capture feedback */}
			<div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
				{statusAnnouncement}
			</div>

			{/* Top controls bar: Layout selector + Camera/Upload mode switch */}
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<div className="w-full lg:max-w-md">
					<LayoutSelector
						value={layoutId}
						disabled={isCapturingSequence}
						onChange={handleLayoutChange}
					/>
				</div>

				<div
					role="tablist"
					aria-label="Capture source"
					className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-surface p-1.5 sm:w-fit"
				>
					<button
						type="button"
						role="tab"
						aria-selected={mode === "camera"}
						onClick={() => handleModeChange("camera")}
						className={cn(
							"booth-tactile inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium",
							mode === "camera"
								? "bg-primary text-primary-foreground"
								: "text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
						)}
					>
						<CameraIcon aria-hidden="true" className="size-4" />
						<span>Live Camera</span>
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={mode === "upload"}
						onClick={() => handleModeChange("upload")}
						className={cn(
							"booth-tactile inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium",
							mode === "upload"
								? "bg-primary text-primary-foreground"
								: "text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
						)}
					>
						<UploadIcon aria-hidden="true" className="size-4" />
						<span>Upload Photo</span>
					</button>
				</div>
			</div>

			{/* Main stage grid: Viewfinder/Upload left, Slots & Continue CTA right */}
			<div className="grid flex-1 items-start gap-6 lg:grid-cols-12">
				{/* Left: Camera Viewfinder OR Upload Dropzone */}
				<div className="flex flex-col gap-4 lg:col-span-7">
					{mode === "camera" ? (
						<div className="relative overflow-hidden rounded-2xl border border-border bg-[#050807] shadow-2xl">
							<div className="relative aspect-4/3 w-full overflow-hidden sm:aspect-16/10">
								<video
									ref={camera.videoRef}
									playsInline
									muted
									autoPlay
									className={cn(
										"size-full object-cover transition-opacity duration-200",
										camera.mirrored && "-scale-x-100",
										camera.status === "ready" ? "opacity-100" : "opacity-0",
									)}
								/>

								{/* Tactical Corner HUD Ticks */}
								<div aria-hidden="true" className="pointer-events-none absolute inset-4">
									<span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-accent-glow/80" />
									<span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-accent-glow/80" />
									<span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-accent-glow/80" />
									<span className="absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-accent-glow/80" />
								</div>

								{/* Top HUD status chip */}
								<div className="pointer-events-none absolute top-4 right-4 left-4 z-10 flex items-center justify-between">
									<span className="inline-flex items-center gap-2 rounded-md border border-border/80 bg-background/90 px-2.5 py-1 font-mono text-[11px] text-foreground">
										<span
											aria-hidden="true"
											className={cn(
												"size-2 rounded-full",
												camera.status === "ready" ? "bg-primary" : "bg-destructive",
											)}
										/>
										<span>
											SLOT {String(activeSlotIndex + 1).padStart(2, "0")}/
											{String(preset.slotCount).padStart(2, "0")}
										</span>
									</span>

									<span className="rounded-md border border-border/80 bg-background/90 px-2.5 py-1 font-mono text-[11px] text-accent-silver">
										{preset.name.toUpperCase()}
									</span>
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
														<RefreshCwIcon aria-hidden="true" />
														Retry Camera
													</Button>
													<Button
														size="sm"
														onClick={() => handleModeChange("upload")}
														className="booth-tactile"
													>
														<UploadIcon aria-hidden="true" />
														Upload Photo
													</Button>
												</div>
											</>
										)}
									</div>
								) : null}
							</div>

							{/* Camera Controls Bar */}
							<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3.5">
								{/* Countdown selector */}
								<div
									role="group"
									aria-label="Shutter countdown timer"
									className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/70 p-1"
								>
									<TimerIcon aria-hidden="true" className="mx-1.5 size-3.5 text-accent-silver" />
									{COUNTDOWN_OPTIONS.map((sec) => (
										<button
											key={sec}
											type="button"
											disabled={isCapturingSequence}
											aria-pressed={countdownSeconds === sec}
											onClick={() => setCountdownSeconds(sec)}
											className={cn(
												"booth-tactile rounded-md px-2.5 py-1 font-mono text-xs disabled:opacity-50",
												countdownSeconds === sec
													? "bg-primary text-primary-foreground"
													: "text-muted-foreground hover:text-foreground",
											)}
										>
											{sec === 0 ? "Off" : `${sec}s`}
										</button>
									))}
								</div>

								{/* Tactile Shutter Button (Forged Silver ring + Latverian Emerald core) */}
								<div className="flex items-center gap-2">
									{isCapturingSequence ? (
										<Button
											variant="destructive"
											size="lg"
											onClick={cancelSequence}
											className="booth-tactile h-12 rounded-full px-5"
										>
											<XIcon aria-hidden="true" />
											Cancel
										</Button>
									) : (
										<button
											type="button"
											disabled={camera.status !== "ready"}
											onClick={() => void runCaptureSequence()}
											aria-label={
												filledCount < preset.slotCount
													? `Snap ${preset.slotCount - filledCount} remaining photo${preset.slotCount - filledCount > 1 ? "s" : ""}`
													: `Retake slot ${activeSlotIndex + 1}`
											}
											className="booth-tactile group relative flex size-16 items-center justify-center rounded-full border-[3px] border-accent-silver bg-background p-1.5 shadow-[0_0_24px_rgba(22,163,74,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
										>
											<span className="size-full rounded-full bg-primary transition-colors duration-150 group-hover:bg-primary/90" />
										</button>
									)}
								</div>

								{/* Mirror & Camera Switch */}
								<div className="flex items-center gap-1.5">
									<Button
										type="button"
										size="icon"
										variant={camera.mirrored ? "secondary" : "outline"}
										disabled={isCapturingSequence || camera.status !== "ready"}
										onClick={camera.toggleMirror}
										aria-label={
											camera.mirrored ? "Disable mirror preview" : "Enable mirror preview"
										}
										aria-pressed={camera.mirrored}
										title="Mirror"
										className="booth-tactile"
									>
										<FlipHorizontal2Icon aria-hidden="true" />
									</Button>
									<Button
										type="button"
										size="icon"
										variant="outline"
										disabled={isCapturingSequence || camera.status !== "ready"}
										onClick={camera.toggleFacingMode}
										aria-label="Switch front or rear camera"
										title="Switch Camera"
										className="booth-tactile"
									>
										<SwitchCameraIcon aria-hidden="true" />
									</Button>
								</div>
							</div>
						</div>
					) : (
						/* Upload Dropzone Mode */
						<div
							onDragOver={(event) => {
								event.preventDefault();
								setIsDraggingFiles(true);
							}}
							onDragLeave={() => setIsDraggingFiles(false)}
							onDrop={handleDrop}
							className={cn(
								"flex min-h-85 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors duration-150 sm:min-h-100",
								isDraggingFiles
									? "border-primary bg-primary/10"
									: "border-border bg-surface/80 hover:border-accent-silver/40",
							)}
						>
							<div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-accent-glow">
								<UploadIcon aria-hidden="true" className="size-6" />
							</div>

							<h2 className="font-display text-xl font-bold text-foreground">
								Upload {preset.slotCount > 1 ? `up to ${preset.slotCount} photos` : "your photo"}
							</h2>
							<p className="mt-2 max-w-sm text-sm text-muted-foreground">
								Drop images here or browse your device gallery. Photos stay strictly on your device.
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
								<UploadIcon aria-hidden="true" />
								Choose {preset.slotCount > 1 ? "Photos" : "Photo"}
							</Button>

							{uploadError ? (
								<p role="alert" className="mt-4 text-xs font-medium text-destructive">
									{uploadError}
								</p>
							) : null}
						</div>
					)}
				</div>

				{/* Right: Slot Strip & Continue CTA */}
				<div className="flex flex-col gap-5 rounded-2xl border border-border/80 bg-surface/65 p-4 sm:p-5 lg:col-span-5">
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

					<div className="flex flex-col gap-2.5 border-t border-border pt-4">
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
							<ArrowRightIcon aria-hidden="true" />
						</Button>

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
								className="booth-tactile w-full text-muted-foreground hover:text-destructive"
							>
								<Trash2Icon aria-hidden="true" />
								Clear All Slots
							</Button>
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}
