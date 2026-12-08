import { CameraIcon, ImagePlusIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { CapturedPhoto } from "@/themes/types";

interface SlotStripProps {
	readonly slots: readonly (CapturedPhoto | null)[];
	readonly activeIndex: number;
	readonly disabled?: boolean;
	readonly onSelectSlot: (index: number) => void;
	readonly onReplaceSlot: (index: number) => void;
	readonly onClearSlot: (index: number) => void;
}

export const SlotStrip = memo(function SlotStrip({
	slots,
	activeIndex,
	disabled = false,
	onSelectSlot,
	onReplaceSlot,
	onClearSlot,
}: SlotStripProps) {
	return (
		<div className={cn("grid gap-3", slots.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
			{slots.map((photo, index) => {
				const isTarget = index === activeIndex;
				const slotNumber = String(index + 1).padStart(2, "0");

				return (
					<div
						key={`slot-${index}`}
						className={cn(
							"group relative overflow-hidden rounded-xl border bg-background/80 transition-[border-color,box-shadow] duration-150",
							isTarget
								? "border-primary ring-2 ring-primary/30"
								: "border-border/80 hover:border-accent-silver/40",
						)}
					>
						<button
							type="button"
							disabled={disabled}
							onClick={() => onSelectSlot(index)}
							aria-label={
								photo
									? `Select slot ${slotNumber} to retake`
									: `Select empty slot ${slotNumber} for next capture`
							}
							className={cn(
								"booth-tactile relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed",
								slots.length === 1 ? "aspect-4/3" : "aspect-4/3",
							)}
						>
							{photo ? (
								<>
									<img
										src={photo.src}
										alt={`Captured photo slot ${slotNumber}`}
										draggable={false}
										className="size-full object-cover select-none"
									/>
									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-linear-to-b from-background/75 via-background/30 to-transparent"
									/>
								</>
							) : (
								<div
									className={cn(
										"flex size-full flex-col items-center justify-center gap-1.5 px-3 text-center transition-colors",
										isTarget
											? "bg-primary/5 text-foreground"
											: "bg-surface/40 text-muted-foreground",
									)}
								>
									{isTarget ? (
										<CameraIcon aria-hidden="true" className="size-4 text-accent-glow" />
									) : (
										<ImagePlusIcon aria-hidden="true" className="size-4 text-muted-foreground/75" />
									)}
									<span className="font-mono text-[11px] tracking-wider uppercase">
										{isTarget ? "Next shot" : "Empty"}
									</span>
								</div>
							)}

							{/* Single top-left slot index badge */}
							<span
								className={cn(
									"pointer-events-none absolute top-2 left-2 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium",
									isTarget
										? "bg-primary text-primary-foreground"
										: "border border-border/70 bg-background/85 text-accent-silver",
								)}
							>
								{slotNumber}
							</span>
						</button>

						{/* Compact top-right overlay actions (no repetitive bottom bars) */}
						<div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-1">
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										type="button"
										size="icon-sm"
										variant="secondary"
										disabled={disabled}
										onClick={() => onReplaceSlot(index)}
										aria-label={
											photo
												? `Replace photo in slot ${slotNumber}`
												: `Upload photo into slot ${slotNumber}`
										}
										className="booth-tactile size-7 border border-border/70 bg-background/85 text-accent-silver backdrop-blur-xs hover:bg-surface-elevated hover:text-foreground"
									>
										{photo ? (
											<RotateCcwIcon aria-hidden="true" />
										) : (
											<ImagePlusIcon aria-hidden="true" />
										)}
									</Button>
								</TooltipTrigger>
								<TooltipContent side="top">
									{photo ? "Replace from gallery" : "Upload into slot"}
								</TooltipContent>
							</Tooltip>

							{photo ? (
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											type="button"
											size="icon-sm"
											variant="secondary"
											disabled={disabled}
											onClick={() => onClearSlot(index)}
											aria-label={`Remove photo from slot ${slotNumber}`}
											className="booth-tactile size-7 border border-border/70 bg-background/85 text-muted-foreground backdrop-blur-xs hover:border-destructive/50 hover:bg-destructive/15 hover:text-destructive"
										>
											<Trash2Icon aria-hidden="true" />
										</Button>
									</TooltipTrigger>
									<TooltipContent side="top">Clear slot</TooltipContent>
								</Tooltip>
							) : null}
						</div>
					</div>
				);
			})}
		</div>
	);
});
