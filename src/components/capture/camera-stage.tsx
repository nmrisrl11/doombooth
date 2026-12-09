import {
	CameraIcon,
	CameraOffIcon,
	FlipHorizontal2Icon,
	RefreshCwIcon,
	SwitchCameraIcon,
	TimerIcon,
	UploadIcon,
	XIcon,
} from "lucide-react";
import { memo } from "react";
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
import type { CapturedPhoto } from "@/themes/types";

interface CameraStageProps {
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
								<CameraIcon aria-hidden="true" className="size-8 animate-pulse text-accent-glow" />
								<p className="text-sm font-medium text-foreground">Starting camera viewfinder...</p>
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
									<Button size="sm" onClick={onSwitchToUpload} className="booth-tactile">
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

				{/* Center: Dead-Center Tactile Shutter Button */}
				<div className="flex items-center justify-center justify-self-center">
					{isCapturingSequence ? (
						<Button
							variant="destructive"
							size="lg"
							onClick={onCancelSequence}
							className="booth-tactile h-12 rounded-full px-5"
						>
							<XIcon data-icon="inline-start" aria-hidden="true" />
							Cancel
						</Button>
					) : (
						<button
							type="button"
							disabled={camera.status !== "ready"}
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
	);
});
