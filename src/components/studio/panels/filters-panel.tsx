import { CheckIcon } from "lucide-react";
import { memo } from "react";
import { cn } from "@/lib/utils";
import type { FilterDefinition } from "@/themes/types";

interface FiltersPanelProps {
	readonly filters: readonly FilterDefinition[];
	readonly selectedFilterId: string;
	readonly previewPhotoSrc: string | null;
	readonly onSelectFilter: (filterId: string) => void;
}

export const FiltersPanel = memo(function FiltersPanel({
	filters,
	selectedFilterId,
	previewPhotoSrc,
	onSelectFilter,
}: FiltersPanelProps) {
	return (
		<div className="grid grid-cols-2 gap-2.5">
			{filters.map((filter) => {
				const isSelected = filter.id === selectedFilterId;
				return (
					<button
						key={filter.id}
						type="button"
						aria-pressed={isSelected}
						onClick={() => onSelectFilter(filter.id)}
						className={cn(
							"booth-tactile flex flex-col gap-2 rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
							isSelected
								? "border-white/15 bg-surface-elevated text-foreground"
								: "border-border/75 bg-background/60 text-muted-foreground hover:border-accent-silver/30 hover:text-foreground",
						)}
					>
						<div className="relative aspect-4/3 w-full overflow-hidden rounded-md border border-border/60 bg-[#050807]">
							{previewPhotoSrc ? (
								<img
									src={previewPhotoSrc}
									alt=""
									aria-hidden="true"
									draggable={false}
									style={{ filter: filter.cssFilter }}
									className="pointer-events-none size-full object-cover select-none"
								/>
							) : (
								<span
									aria-hidden="true"
									style={{ background: filter.swatchGradient }}
									className="block size-full"
								/>
							)}
							{filter.previewOverlayClass ? (
								<span
									aria-hidden="true"
									className={cn("pointer-events-none absolute inset-0", filter.previewOverlayClass)}
								/>
							) : null}
						</div>
						<span className="flex items-center justify-between gap-1.5 px-1 pb-0.5">
							<span className="truncate text-xs font-medium text-foreground">{filter.name}</span>
							{isSelected ? (
								<CheckIcon aria-hidden="true" className="size-3.5 shrink-0 text-accent-glow" />
							) : null}
						</span>
					</button>
				);
			})}
		</div>
	);
});
