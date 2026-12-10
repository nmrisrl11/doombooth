import { Trash2Icon } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { StudioRelicsIcon } from "@/components/icons";
import { EmptyState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { APP_CONFIG } from "@/config/app";
import { svgToDataUrl } from "@/lib/svg-loader";
import type { StickerCategory, StickerDefinition } from "@/themes/types";

const STICKER_CATEGORIES: readonly { readonly id: StickerCategory; readonly label: string }[] = [
	{ id: "masks", label: "Relics" },
	{ id: "arcane", label: "Arcane FX" },
	{ id: "stamps", label: "Stamps" },
];

interface StickersPanelProps {
	readonly stickers: readonly StickerDefinition[];
	readonly stickerCount: number;
	readonly onAddSticker: (sticker: StickerDefinition) => void;
	readonly onClearStickers: () => void;
}

export const StickersPanel = memo(function StickersPanel({
	stickers,
	stickerCount,
	onAddSticker,
	onClearStickers,
}: StickersPanelProps) {
	const [stickerCategory, setStickerCategory] = useState<StickerCategory>("masks");

	const stickerCards = useMemo(() => {
		return stickers
			.filter((sticker) => sticker.category === stickerCategory)
			.map((sticker) => ({
				sticker,
				src: sticker.imageSrc ?? svgToDataUrl(sticker.svg),
			}));
	}, [stickers, stickerCategory]);

	const isAtStickerCap = stickerCount >= APP_CONFIG.maxStickers;

	return (
		<div className="flex flex-col gap-3">
			<ToggleGroup
				type="single"
				spacing={1}
				value={stickerCategory}
				aria-label="Sticker category"
				onValueChange={(nextValue) => {
					if (nextValue) {
						setStickerCategory(nextValue as StickerCategory);
					}
				}}
				className="grid w-full grid-cols-3 rounded-xl border border-border/75 bg-background/80 p-1"
			>
				{STICKER_CATEGORIES.map((category) => (
					<ToggleGroupItem
						key={category.id}
						value={category.id}
						className="booth-tactile h-8 rounded-lg border border-transparent text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
					>
						{category.label}
					</ToggleGroupItem>
				))}
			</ToggleGroup>

			<div className="flex h-7 items-center justify-between gap-2 px-0.5">
				<span className="font-mono text-[11px] text-muted-foreground">
					{stickerCount > 0
						? `${stickerCount}/${APP_CONFIG.maxStickers} PLACED`
						: `TAP TO PLACE · 0/${APP_CONFIG.maxStickers}`}
				</span>
				{stickerCount > 0 ? (
					<Button
						type="button"
						size="sm"
						variant="ghost"
						onClick={onClearStickers}
						className="booth-tactile h-6 px-2 text-xs text-muted-foreground hover:text-destructive"
					>
						<Trash2Icon data-icon="inline-start" aria-hidden="true" />
						Clear all
					</Button>
				) : null}
			</div>

			{stickerCards.length === 0 ? (
				<EmptyState
					variant="inline"
					headingLevel="h3"
					icon={<StudioRelicsIcon className="size-4" />}
					title="No Stickers Here"
					description="This category does not have any stickers in the active pack yet."
				/>
			) : (
				<div className="grid grid-cols-3 gap-2">
					{stickerCards.map(({ sticker, src }) => (
						<button
							key={sticker.id}
							type="button"
							disabled={isAtStickerCap}
							onClick={() => onAddSticker(sticker)}
							aria-label={`Add ${sticker.name} sticker`}
							className="booth-tactile group relative flex aspect-square flex-col items-center justify-between overflow-hidden rounded-xl border border-border/75 bg-background/80 p-2 text-center hover:border-white/15 hover:bg-surface-elevated/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
						>
							<span
								aria-hidden="true"
								className="booth-sticker-dots pointer-events-none absolute inset-0 opacity-85 transition-opacity duration-150 group-hover:opacity-100"
							/>
							<span className="relative z-10 flex w-full flex-1 items-center justify-center">
								<img
									src={src}
									alt=""
									aria-hidden="true"
									crossOrigin="anonymous"
									draggable={false}
									loading="lazy"
									decoding="async"
									width={96}
									height={Math.max(1, Math.round(96 / sticker.aspectRatio))}
									style={{ aspectRatio: String(sticker.aspectRatio) }}
									className="pointer-events-none max-h-12 w-full object-contain transition-transform duration-150 select-none group-hover:scale-105"
								/>
							</span>
							<span className="relative z-10 w-full truncate text-[11px] leading-tight text-accent-silver">
								{sticker.name}
							</span>
						</button>
					))}
				</div>
			)}
		</div>
	);
});
