import { CheckIcon } from "lucide-react";
import { memo } from "react";
import { cn } from "@/lib/utils";
import type { FrameDefinition } from "@/themes/types";

const THUMBNAIL_POSITION_CLASS: Readonly<
	Record<NonNullable<FrameDefinition["thumbnailPosition"]>, string>
> = {
	top: "object-top",
	center: "object-center",
	bottom: "object-bottom",
};

interface FramesPanelProps {
	readonly frames: readonly FrameDefinition[];
	readonly selectedFrameId: string;
	readonly onSelectFrame: (frameId: string) => void;
}

function FramePreviewGlyph({ frame }: { readonly frame: FrameDefinition }) {
	if (frame.backdropSrc) {
		const positionClass = THUMBNAIL_POSITION_CLASS[frame.thumbnailPosition ?? "center"];
		return (
			<div className="relative h-16 w-full overflow-hidden rounded-md bg-[#050807]">
				<img
					src={frame.backdropSrc}
					alt=""
					aria-hidden="true"
					crossOrigin="anonymous"
					draggable={false}
					className={cn("pointer-events-none size-full object-cover select-none", positionClass)}
				/>
			</div>
		);
	}

	return (
		<div className="relative h-16 w-full overflow-hidden rounded-md bg-[#0b100e]">
			<span
				aria-hidden="true"
				style={{ backgroundColor: frame.accentHex }}
				className="pointer-events-none absolute bottom-2 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full"
			/>
		</div>
	);
}

export const FramesPanel = memo(function FramesPanel({
	frames,
	selectedFrameId,
	onSelectFrame,
}: FramesPanelProps) {
	return (
		<div className="grid grid-cols-2 gap-2.5">
			{frames.map((frame) => {
				const isSelected = frame.id === selectedFrameId;
				const materialTag = frame.materialTag ?? frame.description;
				return (
					<button
						key={frame.id}
						type="button"
						aria-pressed={isSelected}
						onClick={() => onSelectFrame(frame.id)}
						className={cn(
							"booth-tactile flex flex-col gap-2 rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
							isSelected
								? "border-white/15 bg-surface-elevated text-foreground"
								: "border-border/75 bg-background/60 text-muted-foreground hover:border-accent-silver/30 hover:text-foreground",
						)}
					>
						<FramePreviewGlyph frame={frame} />
						<div className="flex min-w-0 items-start justify-between gap-1.5 px-1 pb-0.5">
							<div className="min-w-0">
								<span className="block truncate font-display text-sm font-bold tracking-wide text-foreground uppercase">
									{frame.name}
								</span>
								<span className="mt-0.5 block truncate font-mono text-[10px] text-muted-foreground">
									{materialTag}
								</span>
							</div>
							{isSelected ? (
								<CheckIcon
									aria-hidden="true"
									className="mt-0.5 size-3.5 shrink-0 text-accent-glow"
								/>
							) : null}
						</div>
					</button>
				);
			})}
		</div>
	);
});
