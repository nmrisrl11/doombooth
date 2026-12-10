import { memo, type ReactNode, useState } from "react";
import {
	StudioFiltersIcon,
	StudioFramesIcon,
	StudioRelicsIcon,
	StudioStampIcon,
} from "@/components/icons";
import { FiltersPanel } from "@/components/studio/panels/filters-panel";
import { FramesPanel } from "@/components/studio/panels/frames-panel";
import { StampPanel } from "@/components/studio/panels/stamp-panel";
import { StickersPanel } from "@/components/studio/panels/stickers-panel";
import { Card, CardFooter } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CinemaTicketStamp, StickerDefinition, ThemePack } from "@/themes/types";

type StudioTab = "frames" | "filters" | "stickers" | "stamp";

const STUDIO_TABS: readonly {
	readonly id: StudioTab;
	readonly label: string;
	readonly icon: typeof StudioFramesIcon;
}[] = [
	{ id: "frames", label: "Frames", icon: StudioFramesIcon },
	{ id: "filters", label: "Filters", icon: StudioFiltersIcon },
	{ id: "stickers", label: "Stickers", icon: StudioRelicsIcon },
	{ id: "stamp", label: "Stamp", icon: StudioStampIcon },
];

interface StudioToolDockProps {
	readonly theme: ThemePack;
	readonly frameId: string;
	readonly filterId: string;
	readonly titleText: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	readonly ticketStamp: CinemaTicketStamp;
	readonly stickerCount: number;
	readonly previewPhotoSrc: string | null;
	readonly onSelectFrame: (frameId: string) => void;
	readonly onSelectFilter: (filterId: string) => void;
	readonly onAddSticker: (sticker: StickerDefinition) => void;
	readonly onClearStickers: () => void;
	readonly onChangeTitleText: (text: string) => void;
	readonly onChangeStampText: (text: string) => void;
	readonly onToggleShowStamp: (show: boolean) => void;
	readonly onUpdateTicketStamp: (patch: Partial<CinemaTicketStamp>) => void;
	readonly footer?: ReactNode;
}

export const StudioToolDock = memo(function StudioToolDock({
	theme,
	frameId,
	filterId,
	titleText,
	stampText,
	showStamp,
	ticketStamp,
	stickerCount,
	previewPhotoSrc,
	onSelectFrame,
	onSelectFilter,
	onAddSticker,
	onClearStickers,
	onChangeTitleText,
	onChangeStampText,
	onToggleShowStamp,
	onUpdateTicketStamp,
	footer,
}: StudioToolDockProps) {
	const [activeTab, setActiveTab] = useState<StudioTab>("frames");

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
						<TabsContent value="frames" className="mt-0">
							<FramesPanel
								frames={theme.frames}
								selectedFrameId={frameId}
								onSelectFrame={onSelectFrame}
							/>
						</TabsContent>

						<TabsContent value="filters" className="mt-0">
							<FiltersPanel
								filters={theme.filters}
								selectedFilterId={filterId}
								previewPhotoSrc={previewPhotoSrc}
								onSelectFilter={onSelectFilter}
							/>
						</TabsContent>

						<TabsContent value="stickers" className="mt-0">
							<StickersPanel
								stickers={theme.stickers}
								stickerCount={stickerCount}
								onAddSticker={onAddSticker}
								onClearStickers={onClearStickers}
							/>
						</TabsContent>

						<TabsContent value="stamp" className="mt-0">
							<StampPanel
								stamps={theme.stamps}
								titleText={titleText}
								stampText={stampText}
								showStamp={showStamp}
								ticketStamp={ticketStamp}
								onChangeTitleText={onChangeTitleText}
								onChangeStampText={onChangeStampText}
								onToggleShowStamp={onToggleShowStamp}
								onUpdateTicketStamp={onUpdateTicketStamp}
							/>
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
