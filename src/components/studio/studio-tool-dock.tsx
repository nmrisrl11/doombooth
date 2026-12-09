import {
	CheckIcon,
	FrameIcon,
	SlidersHorizontalIcon,
	SparklesIcon,
	Trash2Icon,
	TypeIcon,
	XIcon,
} from "lucide-react";
import { memo, type ReactNode, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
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
	{ id: "masks", label: "Relics" },
	{ id: "arcane", label: "Arcane FX" },
	{ id: "stamps", label: "Stamps" },
];

const FRAME_MATERIAL_TAGS: Readonly<Record<string, string>> = {
	"imax-poster": "Key Art · Billing",
	"doom-sovereign": "Arcane · Lightning",
	"latverian-citadel": "Citadel Art · Jade",
	"multiverse-incursion": "Cosmic Rift · 616",
	"comic-splash-616": "Comic Art · Ink",
	"avengers-gold": "Crimson · Gold",
	"vibranium-night": "Wakanda · Violet",
	"sanctum-portal": "Mystic · Sparks",
	"quantum-cosmos": "Nebula · Cyan",
	"sentinel-ash": "X-Men · Sentinels",
	"fantastic-horizon": "Fantastic · Cobalt",
	"optic-visor": "Cyclops · Ruby",
	"mjolnir-storm": "Thor · Thunder",
	"ten-rings-aura": "Shang-Chi · Rings",
	"star-spangled-steel": "Captain · Steel",
	"thunderbolts-noir": "Thunderbolts · Noir",
};

const FRAME_THUMBNAIL_POSITION: Readonly<Record<string, string>> = {
	"imax-poster": "object-bottom",
	"doom-sovereign": "object-top",
	"latverian-citadel": "object-top",
	"multiverse-incursion": "object-bottom",
	"comic-splash-616": "object-top",
	"avengers-gold": "object-bottom",
	"vibranium-night": "object-top",
	"sanctum-portal": "object-top",
	"quantum-cosmos": "object-bottom",
	"sentinel-ash": "object-top",
	"fantastic-horizon": "object-top",
	"optic-visor": "object-top",
	"mjolnir-storm": "object-top",
	"ten-rings-aura": "object-bottom",
	"star-spangled-steel": "object-bottom",
	"thunderbolts-noir": "object-top",
};

const FILTER_OVERLAY_STYLES: Readonly<Record<string, string>> = {
	"latverian-emerald":
		"bg-linear-to-b from-emerald-400/20 via-emerald-600/10 to-emerald-950/45 mix-blend-soft-light",
	"brushed-chrome":
		"bg-linear-to-br from-slate-200/20 via-slate-400/10 to-emerald-700/15 mix-blend-soft-light",
	"incursion-glitch":
		"bg-[repeating-linear-gradient(0deg,rgba(74,222,128,0.12)_0px,rgba(74,222,128,0.12)_1px,transparent_1px,transparent_4px)]",
	"imax-noir": "bg-[radial-gradient(circle_at_center,transparent_42%,rgba(5,7,6,0.58)_100%)]",
	"halftone-ink": "bg-[radial-gradient(rgba(7,10,9,0.28)_1px,transparent_1px)] bg-size-[6px_6px]",
	"quantum-realm":
		"bg-linear-to-br from-cyan-400/25 via-indigo-500/15 to-fuchsia-500/30 mix-blend-soft-light",
	"asgard-gold":
		"bg-linear-to-b from-amber-300/25 via-amber-600/15 to-amber-950/35 mix-blend-soft-light",
	"crimson-hex":
		"bg-linear-to-br from-red-500/30 via-red-800/15 to-purple-950/40 mix-blend-soft-light",
	"silver-age-64": "bg-amber-100/15 mix-blend-multiply",
};

function FramePreviewGlyph({
	frameId,
	accentHex,
	backdropSrc,
}: {
	readonly frameId: string;
	readonly accentHex: string;
	readonly backdropSrc?: string;
}) {
	if (backdropSrc) {
		const positionClass = FRAME_THUMBNAIL_POSITION[frameId] ?? "object-center";
		return (
			<div className="relative h-16 w-full overflow-hidden rounded-md bg-[#050807]">
				<img
					src={backdropSrc}
					alt=""
					aria-hidden="true"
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
				style={{ backgroundColor: accentHex }}
				className="pointer-events-none absolute bottom-2 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full"
			/>
		</div>
	);
}

interface StudioToolDockProps {
	readonly theme: ThemePack;
	readonly frameId: string;
	readonly filterId: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	readonly stickerCount: number;
	readonly previewPhotoSrc: string | null;
	readonly onSelectFrame: (frameId: string) => void;
	readonly onSelectFilter: (filterId: string) => void;
	readonly onAddSticker: (sticker: StickerDefinition) => void;
	readonly onClearStickers: () => void;
	readonly onChangeStampText: (text: string) => void;
	readonly onToggleShowStamp: (show: boolean) => void;
	readonly footer?: ReactNode;
}

export const StudioToolDock = memo(function StudioToolDock({
	theme,
	frameId,
	filterId,
	stampText,
	showStamp,
	stickerCount,
	previewPhotoSrc,
	onSelectFrame,
	onSelectFilter,
	onAddSticker,
	onClearStickers,
	onChangeStampText,
	onToggleShowStamp,
	footer,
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

	return (
		<Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-0 ring-0">
			<Tabs
				value={activeTab}
				onValueChange={(nextValue) => setActiveTab(nextValue as StudioTab)}
				className="flex min-h-0 flex-1 flex-col gap-0"
			>
				{/* Concentric 4-tab switcher: Card(16) - p-1.5(6) = 10px track -> p-1(4) = 6px (rounded-md) pill */}
				<div className="border-b border-border/80 p-1.5">
					<TabsList
						aria-label="Studio customization tools"
						className="grid w-full grid-cols-4 rounded-[10px] border border-border/75 bg-background/80 p-1 group-data-horizontal/tabs:h-10"
					>
						{STUDIO_TABS.map((tab) => {
							const Icon = tab.icon;
							return (
								<TabsTrigger
									key={tab.id}
									value={tab.id}
									className="booth-tactile h-full gap-1.5 rounded-md border border-transparent px-2 text-xs font-medium text-muted-foreground hover:text-foreground data-active:border-white/15 data-active:bg-surface-elevated data-active:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-none [&[data-state=active]_svg]:text-accent-glow"
								>
									<Icon aria-hidden="true" />
									<span className="truncate">{tab.label}</span>
								</TabsTrigger>
							);
						})}
					</TabsList>
				</div>

				{/* Scrollable tool body */}
				<ScrollArea className="min-h-0 flex-1 lg:max-h-[64dvh]">
					<div className="p-4">
						{/* FRAMES TAB: 2-column theatrical & comic frame cards */}
						<TabsContent value="frames" className="mt-0">
							<div className="grid grid-cols-2 gap-2.5">
								{theme.frames.map((frame) => {
									const isSelected = frame.id === frameId;
									const materialTag = FRAME_MATERIAL_TAGS[frame.id] ?? frame.description;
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
											<FramePreviewGlyph
												frameId={frame.id}
												accentHex={frame.accentHex}
												backdropSrc={frame.backdropSrc}
											/>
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
						</TabsContent>

						{/* FILTERS TAB: 2-column live photo contact sheet (10 grades) */}
						<TabsContent value="filters" className="mt-0">
							<div className="grid grid-cols-2 gap-2.5">
								{theme.filters.map((filter) => {
									const isSelected = filter.id === filterId;
									const overlayClass = FILTER_OVERLAY_STYLES[filter.id];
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
												{overlayClass ? (
													<span
														aria-hidden="true"
														className={cn("pointer-events-none absolute inset-0", overlayClass)}
													/>
												) : null}
											</div>
											<span className="flex items-center justify-between gap-1.5 px-1 pb-0.5">
												<span className="truncate text-xs font-medium text-foreground">
													{filter.name}
												</span>
												{isSelected ? (
													<CheckIcon
														aria-hidden="true"
														className="size-3.5 shrink-0 text-accent-glow"
													/>
												) : null}
											</span>
										</button>
									);
								})}
							</div>
						</TabsContent>

						{/* STICKERS TAB: Concentric category bar + zero-CLS subheader + 3-col grid */}
						<TabsContent value="stickers" className="mt-0">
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

								<div className="grid grid-cols-3 gap-2">
									{stickerCards.map(({ sticker, dataUrl }) => (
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
													src={dataUrl}
													alt=""
													aria-hidden="true"
													draggable={false}
													loading="lazy"
													decoding="async"
													className="pointer-events-none max-h-12 w-full object-contain transition-transform duration-150 select-none group-hover:scale-105"
												/>
											</span>
											<span className="relative z-10 w-full truncate text-[11px] leading-tight text-accent-silver">
												{sticker.name}
											</span>
										</button>
									))}
								</div>
							</div>
						</TabsContent>

						{/* STAMP TAB: Structured bottom-plate panel */}
						<TabsContent value="stamp" className="mt-0">
							<div className="flex flex-col gap-4">
								<div className="flex items-center justify-between gap-3 rounded-xl border border-border/75 bg-background/65 px-3.5 py-3">
									<div className="flex flex-col gap-0.5">
										<Label
											htmlFor={stampSwitchId}
											className="cursor-pointer text-sm text-foreground"
										>
											Bottom-plate stamp
										</Label>
										<span className="text-xs text-muted-foreground">
											Imprints custom text on the print footer
										</span>
									</div>
									<Switch
										id={stampSwitchId}
										checked={showStamp}
										onCheckedChange={onToggleShowStamp}
									/>
								</div>

								<div className="flex flex-col gap-2">
									<div className="flex items-center justify-between gap-2">
										<Label htmlFor={stampInputId} className="text-xs text-accent-silver">
											Plate inscription
										</Label>
										<span className="font-mono text-[11px] text-muted-foreground">
											{stampText.length}/48
										</span>
									</div>
									<div className="relative">
										<Input
											id={stampInputId}
											type="text"
											maxLength={48}
											disabled={!showStamp}
											value={stampText}
											onChange={(event) => onChangeStampText(event.target.value)}
											placeholder="DEC 2026 · EARTH-616"
											className="h-10 rounded-xl border-border/80 bg-background/80 pr-9 font-mono text-base tracking-wide uppercase focus-visible:border-white/25 focus-visible:ring-0 sm:text-sm"
										/>
										{showStamp && stampText.length > 0 ? (
											<button
												type="button"
												onClick={() => onChangeStampText("")}
												aria-label="Clear stamp text"
												className="booth-tactile absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
											>
												<XIcon aria-hidden="true" className="size-3.5" />
											</button>
										) : null}
									</div>
								</div>

								<Separator />

								<div className="flex flex-col gap-2">
									<span className="text-xs font-medium text-muted-foreground">Quick presets</span>
									<div className="grid grid-cols-2 gap-2">
										{theme.stamps.map((preset) => {
											const isSelected = showStamp && preset.text === stampText;
											return (
												<button
													key={preset.id}
													type="button"
													disabled={!showStamp}
													aria-pressed={isSelected}
													onClick={() => onChangeStampText(preset.text)}
													className={cn(
														"booth-tactile flex flex-col gap-1 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45",
														isSelected
															? "border-white/15 bg-surface-elevated text-foreground"
															: "border-border/75 bg-background/60 text-muted-foreground hover:border-accent-silver/30 hover:text-foreground",
													)}
												>
													<span className="flex items-center justify-between gap-1.5">
														<span className="truncate text-xs font-medium text-foreground">
															{preset.label}
														</span>
														{isSelected ? (
															<CheckIcon
																aria-hidden="true"
																className="size-3.5 shrink-0 text-accent-glow"
															/>
														) : null}
													</span>
													<span className="truncate font-mono text-[10px] text-muted-foreground">
														{preset.text}
													</span>
												</button>
											);
										})}
									</div>
								</div>
							</div>
						</TabsContent>
					</div>
				</ScrollArea>
			</Tabs>

			{footer ? (
				<>
					<Separator />
					<CardFooter className="bg-transparent px-4 py-3.5">{footer}</CardFooter>
				</>
			) : null}
		</Card>
	);
});
