import { memo } from "react";
import { LAYOUT_PRESETS } from "@/lib/layouts";
import { cn } from "@/lib/utils";
import type { LayoutId } from "@/themes/types";

interface LayoutSelectorProps {
	readonly value: LayoutId;
	readonly disabled?: boolean;
	readonly onChange: (layoutId: LayoutId) => void;
}

export const LayoutSelector = memo(function LayoutSelector({
	value,
	disabled = false,
	onChange,
}: LayoutSelectorProps) {
	return (
		<div
			role="group"
			aria-label="Choose photobooth layout"
			className="grid grid-cols-4 gap-2 rounded-xl border border-border bg-surface p-1.5"
		>
			{LAYOUT_PRESETS.map((preset) => {
				const isActive = preset.id === value;
				return (
					<button
						key={preset.id}
						type="button"
						disabled={disabled}
						aria-pressed={isActive}
						onClick={() => onChange(preset.id)}
						className={cn(
							"booth-tactile flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
							isActive
								? "border-primary/80 bg-primary/15 text-foreground"
								: "border-transparent bg-transparent text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
						)}
					>
						<span className="font-display text-xs font-bold tracking-wide sm:text-sm">
							{preset.shortLabel}
						</span>
						<span className="mt-0.5 font-mono text-[10px] text-accent-silver">
							{preset.slotCount > 1 ? `${preset.slotCount} shots` : preset.aspectLabel}
						</span>
					</button>
				);
			})}
		</div>
	);
});
