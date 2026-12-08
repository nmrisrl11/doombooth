import {
	CheckIcon,
	FrameIcon,
	SlidersHorizontalIcon,
	SparklesIcon,
	Trash2Icon,
	TypeIcon,
} from "lucide-react";
import { memo, useId, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { APP_CONFIG } from "@/config/app";
import { svgToDataUrl } from "@/lib/svg-loader";
import { cn } from "@/lib/utils";
import type { StickerCategory, StickerDefinition, ThemePack } from "@/themes/types";

type StudioTab = "frames" | "filters" | "stickers" | "stamp";

const STUDIO_TABS: readonly {
	readonly id: StudioTab;
	readonly label: string;
	readonly icon: typeof FrameIcon;
}[] = [
	{ id: "frames", label: "Frames", icon: FrameIcon },
	{ id: "filters", label: "Filters", icon: SlidersHorizontalIcon },
	{ id: "stickers", label: "Stickers", icon: SparklesIcon },
	{ id: "stamp", label: "Stamp", icon: TypeIcon },
];

const STICKER_CATEGORIES: readonly { readonly id: StickerCategory; readonly label: string }[] = [
	{ id: "masks", label: "Masks" },
	{ id: "arcane", label: "Arcane" },
	{ id: "stamps", label: "Stamps" },
];

interface StudioToolDockProps {
	readonly theme: ThemePack;
	readonly frameId: string;
	readonly filterId: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	readonly stickerCount: number;
	readonly onSelectFrame: (frameId: string) => void;
	readonly onSelectFilter: (filterId: string) => void;
	readonly onAddSticker: (sticker: StickerDefinition) => void;
	readonly onClearStickers: () => void;
	readonly onChangeStampText: (text: string) => void;
	readonly onToggleShowStamp: (show: boolean) => void;
}

export const StudioToolDock = memo(function StudioToolDock({
	theme,
	frameId,
	filterId,
	stampText,
	showStamp,
	stickerCount,
	onSelectFrame,
	onSelectFilter,
	onAddSticker,
	onClearStickers,
	onChangeStampText,
	onToggleShowStamp,
}: StudioToolDockProps) {
	const [activeTab, setActiveTab] = useState<StudioTab>("frames");
	const [stickerCategory, setStickerCategory] = useState<StickerCategory>("masks");
	const stampInputId = useId();
	const stampSwitchId = useId();

	const stickerCards = useMemo(() => {
		return theme.stickers
			.filter((sticker) => sticker.category === stickerCategory)
			.map((sticker) => ({
				sticker,
				dataUrl: svgToDataUrl(sticker.svg),
			}));
	}, [theme.stickers, stickerCategory]);

	const isAtStickerCap = stickerCount >= APP_CONFIG.maxStickers;
	const activePresetId = theme.stamps.find((preset) => preset.text === stampText)?.id ?? "";

	return (
		<Card className="gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-0 ring-0">
			<Tabs
				value={activeTab}
				onValueChange={(nextValue) => setActiveTab(nextValue as StudioTab)}
				className="gap-0"
			>
				<div className="border-b border-border/80 bg-background/60 p-2">
					<TabsList
						aria-label="Studio customization tools"
						className="grid h-auto w-full grid-cols-4 rounded-xl bg-transparent p-0"
					>
						{STUDIO_TABS.map((tab) => {
							const Icon = tab.icon;
							return (
								<TabsTrigger
									key={tab.id}
									value={tab.id}
									className="booth-tactile h-auto flex-col gap-1 rounded-lg border border-transparent px-2 py-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground sm:flex-row sm:gap-1.5 data-active:border-primary/50 data-active:bg-surface-elevated data-active:text-foreground"
								>
									<Icon aria-hidden="true" />
									<span>{tab.label}</span>
								</TabsTrigger>
							);
						})}
					</TabsList>
				</div>

				<div className="max-h-96 overflow-y-auto overscroll-contain p-4 lg:max-h-132">
					<TabsContent value="frames" className="mt-0">
						<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
							{theme.frames.map((frame) => {
								const isSelected = frame.id === frameId;
								return (
									<button
										key={frame.id}
										type="button"
										aria-pressed={isSelected}
										onClick={() => onSelectFrame(frame.id)}
										className={cn(
											"booth-tactile flex items-center gap-3 rounded-xl border p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
											isSelected
												? "border-primary/80 bg-surface-elevated/90 text-foreground"
												: "border-border/80 bg-background/60 text-muted-foreground hover:border-accent-silver/35 hover:text-foreground",
										)}
									>
										<span
											aria-hidden="true"
											style={{ background: frame.previewBg }}
											className="relative flex size-11 shrink-0 items-center justify-center rounded-lg border border-accent-silver/30"
										>
											<span
												style={{ backgroundColor: frame.accentHex }}
												className="size-2.5 rounded-full"
											/>
										</span>
										<span className="min-w-0 flex-1">
											<span className="block font-display text-sm font-bold tracking-wide text-foreground uppercase">
												{frame.name}
											</span>
											<span className="mt-0.5 block text-xs text-muted-foreground">
												{frame.description}
											</span>
										</span>
										{isSelected ? (
											<CheckIcon aria-hidden="true" className="size-4 shrink-0 text-accent-glow" />
										) : null}
									</button>
								);
							})}
						</div>
					</TabsContent>

					<TabsContent value="filters" className="mt-0">
						<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
							{theme.filters.map((filter) => {
								const isSelected = filter.id === filterId;
								return (
									<button
										key={filter.id}
										type="button"
										aria-pressed={isSelected}
										onClick={() => onSelectFilter(filter.id)}
										className={cn(
											"booth-tactile flex flex-col gap-2 rounded-xl border p-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
											isSelected
												? "border-primary/80 bg-surface-elevated/90 text-foreground"
												: "border-border/80 bg-background/60 text-muted-foreground hover:border-accent-silver/35 hover:text-foreground",
										)}
									>
										<span
											aria-hidden="true"
											style={{ background: filter.swatchGradient }}
											className="block h-13 w-full rounded-lg border border-border/70"
										/>
										<span className="flex items-center justify-between gap-1 px-1 pb-0.5">
											<span className="text-xs font-medium text-foreground">{filter.name}</span>
											{isSelected ? (
												<CheckIcon aria-hidden="true" className="size-3.5 text-accent-glow" />
											) : null}
										</span>
									</button>
								);
							})}
						</div>
					</TabsContent>

					<TabsContent value="stickers" className="mt-0">
						<div className="flex flex-col gap-3.5">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<ToggleGroup
									type="single"
									size="sm"
									spacing={1}
									value={stickerCategory}
									aria-label="Sticker category"
									onValueChange={(nextValue) => {
										if (nextValue) {
											setStickerCategory(nextValue as StickerCategory);
										}
									}}
									className="rounded-lg border border-border/80 bg-background/70 p-1"
								>
									{STICKER_CATEGORIES.map((category) => (
										<ToggleGroupItem
											key={category.id}
											value={category.id}
											className="booth-tactile h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
										>
											{category.label}
										</ToggleGroupItem>
									))}
								</ToggleGroup>

								<Badge variant="secondary" className="font-mono text-[11px]">
									{stickerCount}/{APP_CONFIG.maxStickers}
								</Badge>
							</div>

							<div className="grid grid-cols-3 gap-2">
								{stickerCards.map(({ sticker, dataUrl }) => (
									<button
										key={sticker.id}
										type="button"
										disabled={isAtStickerCap}
										onClick={() => onAddSticker(sticker)}
										aria-label={`Add ${sticker.name} sticker`}
										className="booth-tactile flex flex-col items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-background/75 px-1.5 py-2.5 text-center hover:border-primary/60 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
									>
										<img
											src={dataUrl}
											alt=""
											draggable={false}
											loading="lazy"
											decoding="async"
											className="pointer-events-none h-11 w-full object-contain select-none"
										/>
										<span className="text-[11px] leading-tight text-accent-silver">
											{sticker.name}
										</span>
									</button>
								))}
							</div>

							{stickerCount > 0 ? (
								<Button
									type="button"
									size="sm"
									variant="ghost"
									onClick={onClearStickers}
									className="booth-tactile w-full text-muted-foreground hover:text-destructive"
								>
									<Trash2Icon data-icon="inline-start" aria-hidden="true" />
									Clear All Stickers
								</Button>
							) : (
								<p className="text-center text-xs text-muted-foreground">
									Tap any sticker to place it on the canvas. Drag to move, or use the corner handle
									to scale and rotate.
								</p>
							)}
						</div>
					</TabsContent>

					<TabsContent value="stamp" className="mt-0">
						<div className="flex flex-col gap-4">
							<div className="flex items-center justify-between rounded-xl border border-border/80 bg-background/65 px-3.5 py-3">
								<Label htmlFor={stampSwitchId} className="cursor-pointer text-sm text-foreground">
									Show bottom stamp
								</Label>
								<Switch
									id={stampSwitchId}
									checked={showStamp}
									onCheckedChange={onToggleShowStamp}
								/>
							</div>

							<div className="flex flex-col gap-2">
								<Label htmlFor={stampInputId} className="text-xs text-accent-silver">
									Custom bottom-plate text
								</Label>
								<Input
									id={stampInputId}
									type="text"
									maxLength={48}
									disabled={!showStamp}
									value={stampText}
									onChange={(event) => onChangeStampText(event.target.value)}
									placeholder="DEC 2026 · EARTH-616"
									className="h-10 bg-background/80 font-mono text-base sm:text-sm"
								/>
							</div>

							<Separator />

							<div className="flex flex-col gap-2">
								<span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
									Quick Presets
								</span>
								<ToggleGroup
									type="single"
									spacing={2}
									value={activePresetId}
									disabled={!showStamp}
									aria-label="Quick stamp presets"
									onValueChange={(nextId) => {
										const match = theme.stamps.find((preset) => preset.id === nextId);
										if (match) {
											onChangeStampText(match.text);
										}
									}}
									className="flex w-full flex-wrap justify-start"
								>
									{theme.stamps.map((preset) => (
										<ToggleGroupItem
											key={preset.id}
											value={preset.id}
											variant="outline"
											size="sm"
											className="booth-tactile h-8 rounded-lg border-border/80 bg-background/60 px-2.5 font-mono text-xs text-accent-silver hover:border-accent-silver/40 hover:text-foreground data-[state=on]:border-primary/75 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
										>
											{preset.label}
										</ToggleGroupItem>
									))}
								</ToggleGroup>
							</div>
						</div>
					</TabsContent>
				</div>
			</Tabs>
		</Card>
	);
});
