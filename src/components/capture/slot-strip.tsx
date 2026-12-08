import { ImagePlusIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import { memo } from "react";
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
		<div className="flex flex-col gap-2.5">
			<div className="flex items-center justify-between">
				<span className="font-mono text-xs text-accent-silver">
					CAPTURED SLOTS ({slots.filter(Boolean).length}/{slots.length})
				</span>
				<span className="text-xs text-muted-foreground">Tap any slot to retake or replace</span>
			</div>

			<div
				className={cn(
					"grid gap-2.5",
					slots.length === 1 ? "max-w-55 grid-cols-1" : "grid-cols-2 sm:grid-cols-4",
				)}
			>
				{slots.map((photo, index) => {
					const isTarget = index === activeIndex;
					const slotNumber = String(index + 1).padStart(2, "0");

					return (
						<div
							key={`slot-${index}`}
							className={cn(
								"group relative overflow-hidden rounded-xl border bg-surface transition-[border-color,box-shadow] duration-150",
								isTarget
									? "border-primary ring-2 ring-primary/35"
									: "border-border hover:border-accent-silver/40",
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
								className="booth-tactile relative block aspect-4/3 w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
							>
								{photo ? (
									<img
										src={photo.src}
										alt={`Captured photo slot ${slotNumber}`}
										className="size-full object-cover"
									/>
								) : (
									<div className="flex size-full flex-col items-center justify-center gap-1 bg-surface-elevated/45 text-muted-foreground">
										<span className="font-mono text-sm font-medium text-accent-silver">
											{slotNumber}
										</span>
										<span className="text-[11px]">{isTarget ? "Ready" : "Empty"}</span>
									</div>
								)}

								<span
									className={cn(
										"absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 font-mono text-[10px]",
										isTarget
											? "bg-primary text-primary-foreground"
											: "bg-background/80 text-accent-silver",
									)}
								>
									{slotNumber}
								</span>
							</button>

							{/* Compact per-slot controls */}
							<div className="flex items-center justify-between border-t border-border/70 bg-background/60 px-2 py-1">
								<button
									type="button"
									disabled={disabled}
									onClick={() => onReplaceSlot(index)}
									aria-label={`Upload replacement photo for slot ${slotNumber}`}
									className="booth-tactile inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-accent-silver hover:bg-surface-elevated hover:text-foreground disabled:opacity-45"
								>
									{photo ? (
										<>
											<RotateCcwIcon aria-hidden="true" className="size-3" />
											<span>Replace</span>
										</>
									) : (
										<>
											<ImagePlusIcon aria-hidden="true" className="size-3" />
											<span>Upload</span>
										</>
									)}
								</button>

								{photo ? (
									<button
										type="button"
										disabled={disabled}
										onClick={() => onClearSlot(index)}
										aria-label={`Remove photo from slot ${slotNumber}`}
										className="booth-tactile rounded p-1 text-muted-foreground hover:bg-destructive/15 hover:text-destructive disabled:opacity-45"
									>
										<Trash2Icon aria-hidden="true" className="size-3.5" />
									</button>
								) : null}
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
});
