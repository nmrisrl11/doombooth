import { RefreshCwIcon, XIcon } from "lucide-react";
import { memo } from "react";
import {
	BoothCameraIcon,
	BoothCameraOffIcon,
	MirrorFlipIcon,
	ShutterTimerIcon,
	SwitchLensIcon,
	UploadTrayIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { UseCameraResult } from "@/hooks/use-camera";
import {
	type CapturePace,
	COUNTDOWN_OPTIONS,
	type CountdownOption,
} from "@/hooks/use-capture-sequence";
import { cn } from "@/lib/utils";
import type { CapturedPhoto, LayoutId } from "@/themes/types";

interface CameraStageProps {
	readonly layoutId: LayoutId;
	readonly camera: UseCameraResult;
	readonly slotCount: number;
	readonly filledCount: number;
	readonly activeSlotIndex: number;
	readonly activeSlotPhoto: CapturedPhoto | null;
	readonly capturePace: CapturePace;
	readonly countdownSeconds: CountdownOption;
	readonly countdownRemaining: number | null;
	readonly isCapturingSequence: boolean;
	readonly isFlashing: boolean;
	readonly onChangeCountdown: (seconds: CountdownOption) => void;
	readonly onRunSequence: () => void;
	readonly onCancelSequence: () => void;
	readonly onSwitchToUpload: () => void;
}

export const CameraStage = memo(function CameraStage({
	layoutId,
	camera,
	slotCount,
	filledCount,
	activeSlotIndex,
	activeSlotPhoto,
	capturePace,
	countdownSeconds,
	countdownRemaining,
	isCapturingSequence,
	isFlashing,
	onChangeCountdown,
	onRunSequence,
	onCancelSequence,
	onSwitchToUpload,
}: CameraStageProps) {
	const shutterAriaLabel =
		capturePace === "auto" && slotCount > 1 && filledCount < slotCount
			? `Auto-snap ${slotCount - filledCount} remaining photo${slotCount - filledCount > 1 ? "s" : ""}`
			: activeSlotPhoto
				? `Retake slot ${activeSlotIndex + 1}`
				: `Snap slot ${activeSlotIndex + 1}`;

	const showCancel =
		isCapturingSequence && (countdownSeconds > 0 || (capturePace === "auto" && slotCount > 1));

	return (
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

				{/* Live hood alignment guide for Suit Up mode */}
				{layoutId === "suit-4-5" && camera.status === "ready" ? (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
					>
						<svg
							viewBox="0 0 320 240"
							fill="none"
							className="h-full w-full max-w-md opacity-75"
							preserveAspectRatio="xMidYMid meet"
						>
							<path
								d="M160 22 C112 22 86 58 80 116 L62 240 M160 22 C208 22 234 58 240 116 L258 240"
								stroke="#4ADE80"
								strokeOpacity="0.45"
								strokeWidth="1.5"
								strokeDasharray="6 6"
							/>
							<ellipse
								cx="160"
								cy="108"
								rx="46"
								ry="60"
								stroke="#4ADE80"
								strokeOpacity="0.85"
								strokeWidth="2"
								strokeDasharray="6 5"
							/>
						</svg>
						<span className="absolute bottom-3 rounded-full border border-white/12 bg-background/80 px-3 py-1 font-mono text-[10px] tracking-wider text-accent-silver uppercase">
							Align face inside hood
						</span>
					</div>
				) : null}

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
					<div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090d0b] p-6 text-center sm:p-8">
						{camera.status === "requesting" ? (
							<div className="flex max-w-xs flex-col items-center">
								<div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-white/10 bg-surface-elevated text-accent-glow">
									<BoothCameraIcon aria-hidden="true" className="size-5 animate-pulse" />
								</div>
								<h2 className="font-display text-xl font-bold tracking-wide text-foreground uppercase">
									Starting Viewfinder
								</h2>
								<p className="mt-1.5 text-sm text-muted-foreground">
									Allow camera access in your browser to snap photos directly.
								</p>
							</div>
						) : (
							<div className="flex max-w-xs flex-col items-center">
								<div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-white/10 bg-surface-elevated text-destructive">
									<BoothCameraOffIcon aria-hidden="true" className="size-5" />
								</div>
								<h2 className="font-display text-xl font-bold tracking-wide text-foreground uppercase">
									{camera.status === "denied"
										? "Camera Blocked"
										: camera.status === "unavailable"
											? "No Camera Found"
											: "Camera Unavailable"}
								</h2>
								<p className="mt-1.5 text-sm text-muted-foreground">
									{camera.status === "denied"
										? "Allow camera access in your browser bar, or upload a photo instead."
										: camera.status === "unavailable"
											? "Connect a camera and retry, or upload a photo from your device."
											: (camera.errorMessage ??
												"Unable to start camera. Retry or upload a photo instead.")}
								</p>
								<div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
									<Button
										variant="outline"
										onClick={camera.retry}
										className="booth-tactile h-9 rounded-full px-4"
									>
										<RefreshCwIcon data-icon="inline-start" aria-hidden="true" />
										Retry Camera
									</Button>
									<Button
										onClick={onSwitchToUpload}
										className="booth-tactile h-9 rounded-full px-4"
									>
										<UploadTrayIcon data-icon="inline-start" aria-hidden="true" />
										Upload Photo
									</Button>
								</div>
							</div>
						)}
					</div>
				) : null}
			</div>

			{/* Mathematically Centered 3-Column Camera Control Deck */}
			<div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-0.5 pt-2.5 pb-1">
				{/* Left: Recessed Timer Well */}
				<div className="inline-flex h-10 w-fit items-center gap-1 justify-self-start rounded-xl border border-border/75 bg-background/80 p-1">
					<ShutterTimerIcon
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
								onChangeCountdown(Number(nextValue) as CountdownOption);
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

				{/* Center: Dead-Center Tactile Shutter Button (fixed h-15 prevents vertical layout shift) */}
				<div className="flex h-15 items-center justify-center justify-self-center">
					{showCancel ? (
						<Button
							variant="destructive"
							size="lg"
							onClick={onCancelSequence}
							className="booth-tactile h-11 rounded-full px-5"
						>
							<XIcon data-icon="inline-start" aria-hidden="true" />
							Cancel
						</Button>
					) : (
						<button
							type="button"
							disabled={camera.status !== "ready" || isCapturingSequence}
							onClick={onRunSequence}
							aria-label={shutterAriaLabel}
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
								aria-label={camera.mirrored ? "Disable mirror preview" : "Enable mirror preview"}
								aria-pressed={camera.mirrored}
								className={cn(
									"booth-tactile inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 sm:px-3",
									camera.mirrored
										? "border-white/15 bg-surface-elevated text-foreground"
										: "border-transparent text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground",
								)}
							>
								<MirrorFlipIcon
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
								<SwitchLensIcon aria-hidden="true" className="size-3.5" />
								<span className="hidden sm:inline">Switch</span>
							</button>
						</TooltipTrigger>
						<TooltipContent side="top">Switch front / rear camera</TooltipContent>
					</Tooltip>
				</div>
			</div>
		</>
	);
});
