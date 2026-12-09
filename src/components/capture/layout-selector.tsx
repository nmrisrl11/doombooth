import { memo } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LAYOUT_PRESETS } from "@/lib/layouts";
import type { LayoutId } from "@/themes/types";

interface LayoutSelectorProps {
	readonly value: LayoutId;
	readonly disabled?: boolean;
	readonly onChange: (layoutId: LayoutId) => void;
}

function FormatGlyph({ layoutId }: { readonly layoutId: LayoutId }) {
	if (layoutId === "strip-4") {
		return (
			<span
				aria-hidden="true"
				className="flex h-5 w-2.5 shrink-0 flex-col gap-px rounded-[2px] border border-current p-[1.5px]"
			>
				<span className="flex-1 bg-current/40" />
				<span className="flex-1 bg-current/40" />
				<span className="flex-1 bg-current/40" />
				<span className="flex-1 bg-current/40" />
			</span>
		);
	}

	if (layoutId === "story-9-16") {
		return (
			<span
				aria-hidden="true"
				className="flex h-5 w-3 shrink-0 rounded-[2px] border border-current p-[1.5px]"
			>
				<span className="size-full bg-current/35" />
			</span>
		);
	}

	if (layoutId === "poster-4-5") {
		return (
			<span
				aria-hidden="true"
				className="flex h-4.5 w-3.5 shrink-0 rounded-[2px] border border-current p-[1.5px]"
			>
				<span className="size-full bg-current/35" />
			</span>
		);
	}

	if (layoutId === "suit-4-5") {
		return (
			<span
				aria-hidden="true"
				className="relative flex h-4.5 w-3.5 shrink-0 flex-col items-center justify-end overflow-hidden rounded-[2px] border border-current p-[1.5px]"
			>
				<span className="mb-[1.5px] h-1.5 w-1.5 rounded-full border border-current" />
				<span className="h-1.5 w-full rounded-t-[2px] bg-current/45" />
			</span>
		);
	}

	return (
		<span
			aria-hidden="true"
			className="grid size-4.5 shrink-0 grid-cols-2 grid-rows-2 gap-px rounded-[2px] border border-current p-[1.5px]"
		>
			<span className="bg-current/40" />
			<span className="bg-current/40" />
			<span className="bg-current/40" />
			<span className="bg-current/40" />
		</span>
	);
}

export const LayoutSelector = memo(function LayoutSelector({
	value,
	disabled = false,
	onChange,
}: LayoutSelectorProps) {
	return (
		<ToggleGroup
			type="single"
			value={value}
			disabled={disabled}
			spacing={1}
			aria-label="Choose photobooth layout"
			onValueChange={(nextValue) => {
				if (nextValue) {
					onChange(nextValue as LayoutId);
				}
			}}
			className="grid w-full grid-cols-3 sm:w-fit sm:grid-cols-5"
		>
			{LAYOUT_PRESETS.map((preset) => (
				<ToggleGroupItem
					key={preset.id}
					value={preset.id}
					aria-label={`${preset.name} (${preset.slotCount === 1 ? "1 shot" : `${preset.slotCount} shots`})`}
					className="group/format booth-tactile h-auto flex-col gap-1 rounded-xl border border-transparent px-2.5 py-2.5 text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground sm:flex-row sm:gap-2.5 sm:px-3.5"
				>
					<span className="transition-colors group-data-[state=on]/format:text-accent-glow">
						<FormatGlyph layoutId={preset.id} />
					</span>
					<span className="flex flex-col items-center leading-none sm:items-start">
						<span className="font-display text-xs font-bold tracking-wider uppercase sm:text-sm">
							{preset.shortLabel}
						</span>
						<span className="mt-0.5 font-mono text-[10px] text-muted-foreground group-data-[state=on]/format:text-accent-silver">
							{preset.slotCount === 1 ? "1 shot" : `${preset.slotCount} shots`}
						</span>
					</span>
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
});
