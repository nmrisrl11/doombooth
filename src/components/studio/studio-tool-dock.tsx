import { FrameIcon, SlidersHorizontalIcon, SparklesIcon, Trash2Icon, TypeIcon } from "lucide-react";
import { memo, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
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
	const tabPrefix = useId();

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
		<div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface/90">
			{/* Tab bar */}
			<div
				role="tablist"
				aria-label="Studio customization tools"
				className="grid grid-cols-4 border-b border-border bg-background/60 p-1.5"
			>
				{STUDIO_TABS.map((tab) => {
					const Icon = tab.icon;
					const isSelected = activeTab === tab.id;
					return (
						<button
							key={tab.id}
							id={`${tabPrefix}-tab-${tab.id}`}
							type="button"
							role="tab"
							aria-selected={isSelected}
							aria-controls={`${tabPrefix}-panel-${tab.id}`}
							onClick={() => setActiveTab(tab.id)}
							className={cn(
								"booth-tactile flex flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:flex-row sm:gap-1.5",
								isSelected
									? "bg-primary/15 text-foreground ring-1 ring-primary/60"
									: "text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
							)}
						>
							<Icon aria-hidden="true" className="size-4" />
							<span>{tab.label}</span>
						</button>
					);
				})}
			</div>

			{/* Tab panels */}
			<div className="max-h-96 overflow-y-auto overscroll-contain p-4 lg:max-h-130">
				{activeTab === "frames" ? (
					<div
						id={`${tabPrefix}-panel-frames`}
						role="tabpanel"
						aria-labelledby={`${tabPrefix}-tab-frames`}
						className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1"
					>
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
											? "border-primary bg-primary/10 text-foreground"
											: "border-border bg-background/50 text-muted-foreground hover:border-accent-silver/35 hover:text-foreground",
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
										<span className="block font-display text-sm font-bold text-foreground">
											{frame.name}
										</span>
										<span className="mt-0.5 block text-xs text-muted-foreground">
											{frame.description}
										</span>
									</span>
								</button>
							);
						})}
					</div>
				) : null}

				{activeTab === "filters" ? (
					<div
						id={`${tabPrefix}-panel-filters`}
						role="tabpanel"
						aria-labelledby={`${tabPrefix}-tab-filters`}
						className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2"
					>
						{theme.filters.map((filter) => {
							const isSelected = filter.id === filterId;
							return (
								<button
									key={filter.id}
									type="button"
									aria-pressed={isSelected}
									onClick={() => onSelectFilter(filter.id)}
									className={cn(
										"booth-tactile flex flex-col gap-2 rounded-xl border p-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
										isSelected
											? "border-primary bg-primary/10 text-foreground"
											: "border-border bg-background/50 text-muted-foreground hover:border-accent-silver/35 hover:text-foreground",
									)}
								>
									<span
										aria-hidden="true"
										style={{ background: filter.swatchGradient }}
										className="block h-12 w-full rounded-lg border border-border/70"
									/>
									<span className="text-xs font-medium text-foreground">{filter.name}</span>
								</button>
							);
						})}
					</div>
				) : null}

				{activeTab === "stickers" ? (
					<div
						id={`${tabPrefix}-panel-stickers`}
						role="tabpanel"
						aria-labelledby={`${tabPrefix}-tab-stickers`}
						className="flex flex-col gap-3"
					>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div
								role="group"
								aria-label="Sticker category"
								className="inline-flex gap-1 rounded-lg border border-border bg-background/70 p-1"
							>
								{STICKER_CATEGORIES.map((category) => (
									<button
										key={category.id}
										type="button"
										aria-pressed={stickerCategory === category.id}
										onClick={() => setStickerCategory(category.id)}
										className={cn(
											"booth-tactile rounded-md px-2.5 py-1 text-xs font-medium",
											stickerCategory === category.id
												? "bg-primary text-primary-foreground"
												: "text-muted-foreground hover:text-foreground",
										)}
									>
										{category.label}
									</button>
								))}
							</div>

							<span className="font-mono text-xs text-accent-silver">
								{stickerCount}/{APP_CONFIG.maxStickers}
							</span>
						</div>

						<div className="grid grid-cols-3 gap-2">
							{stickerCards.map(({ sticker, dataUrl }) => (
								<button
									key={sticker.id}
									type="button"
									disabled={isAtStickerCap}
									onClick={() => onAddSticker(sticker)}
									aria-label={`Add ${sticker.name} sticker`}
									className="booth-tactile flex flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-background/60 px-1.5 py-2.5 text-center hover:border-primary/60 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
								>
									<img
										src={dataUrl}
										alt=""
										loading="lazy"
										decoding="async"
										className="h-11 w-full object-contain"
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
								className="booth-tactile mt-1 w-full text-muted-foreground hover:text-destructive"
							>
								<Trash2Icon aria-hidden="true" />
								Clear All Stickers
							</Button>
						) : (
							<p className="text-center text-xs text-muted-foreground">
								Tap any sticker to place it. Drag to move, or use the corner handle to scale and
								rotate.
							</p>
						)}
					</div>
				) : null}

				{activeTab === "stamp" ? (
					<div
						id={`${tabPrefix}-panel-stamp`}
						role="tabpanel"
						aria-labelledby={`${tabPrefix}-tab-stamp`}
						className="flex flex-col gap-4"
					>
						<div className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
							<span className="text-sm font-medium text-foreground">Show bottom stamp</span>
							<button
								type="button"
								role="switch"
								aria-checked={showStamp}
								onClick={() => onToggleShowStamp(!showStamp)}
								className={cn(
									"booth-tactile relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
									showStamp ? "border-primary bg-primary" : "border-border bg-surface-elevated",
								)}
							>
								<span
									className={cn(
										"inline-block size-4 rounded-full bg-foreground transition-transform duration-150",
										showStamp ? "translate-x-5.5" : "translate-x-1",
									)}
								/>
							</button>
						</div>

						<div className="flex flex-col gap-1.5">
							<label htmlFor={stampInputId} className="text-xs font-medium text-accent-silver">
								Custom bottom-plate text
							</label>
							<input
								id={stampInputId}
								type="text"
								maxLength={48}
								disabled={!showStamp}
								value={stampText}
								onChange={(event) => onChangeStampText(event.target.value)}
								placeholder="DEC 2026 · EARTH-616"
								className="h-10 rounded-lg border border-input bg-background px-3 font-mono text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 sm:text-sm"
							/>
						</div>

						<div className="flex flex-col gap-2">
							<span className="font-mono text-xs text-muted-foreground">QUICK PRESETS</span>
							<div className="flex flex-wrap gap-2">
								{theme.stamps.map((preset) => (
									<button
										key={preset.id}
										type="button"
										disabled={!showStamp}
										onClick={() => onChangeStampText(preset.text)}
										className={cn(
											"booth-tactile rounded-lg border px-2.5 py-1.5 font-mono text-xs disabled:opacity-45",
											stampText === preset.text
												? "border-primary bg-primary/15 text-foreground"
												: "border-border bg-background/60 text-accent-silver hover:border-accent-silver/40",
										)}
									>
										{preset.label}
									</button>
								))}
							</div>
						</div>
					</div>
				) : null}
			</div>
		</div>
	);
});
