import {
	ArrowLeftRightIcon,
	CheckIcon,
	FilmIcon,
	ImageIcon,
	RepeatIcon,
	ZoomInIcon,
	ZoomOutIcon,
} from "lucide-react";
import { memo } from "react";
import { BoothShareIcon, ExportPrintIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { ExportStatus } from "@/hooks/use-share";
import { GIF_PACE_OPTIONS, type GifMotionMode, type GifPaceId } from "@/lib/gif-exporter";
import { cn } from "@/lib/utils";

export type ExportFormat = "png" | "gif";
export type PreviewZoomMode = "fit" | "actual";

const INSPECTOR_TOGGLE_ITEM_CLASS =
	"booth-tactile h-8 w-full gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground [&[data-state=on]_svg]:text-accent-glow";

interface ExportInspectorPanelProps {
	readonly canExportGif: boolean;
	readonly activeFormat: ExportFormat;
	readonly zoomMode: PreviewZoomMode;
	readonly gifMode: GifMotionMode;
	readonly gifPace: GifPaceId;
	readonly hasPreviewUrl: boolean;
	readonly hasPreviewBlob: boolean;
	readonly isRendering: boolean;
	readonly isSharing: boolean;
	readonly shareStatus: ExportStatus;
	readonly outputTitle: string;
	readonly displayDimensions: string;
	readonly fileSizeLabel: string;
	readonly formatLabel: string;
	readonly onFormatChange: (nextFormat: string) => void;
	readonly onZoomChange: (nextZoom: string) => void;
	readonly onGifModeChange: (nextMode: GifMotionMode) => void;
	readonly onGifPaceChange: (nextPace: GifPaceId) => void;
	readonly onDownload: () => void;
	readonly onShare: () => void;
}

export const ExportInspectorPanel = memo(function ExportInspectorPanel({
	canExportGif,
	activeFormat,
	zoomMode,
	gifMode,
	gifPace,
	hasPreviewUrl,
	hasPreviewBlob,
	isRendering,
	isSharing,
	shareStatus,
	outputTitle,
	displayDimensions,
	fileSizeLabel,
	formatLabel,
	onFormatChange,
	onZoomChange,
	onGifModeChange,
	onGifPaceChange,
	onDownload,
	onShare,
}: ExportInspectorPanelProps) {
	return (
		<aside
			aria-label="Export settings and actions"
			className="flex flex-col gap-5 border-t border-border/80 bg-card p-5 md:border-t-0 md:border-l"
		>
			{/* Screen-reader live announcement for export completion */}
			<div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
				{shareStatus === "saved"
					? `Saved ${formatLabel} export.`
					: shareStatus === "shared"
						? `Shared ${formatLabel} export.`
						: ""}
			</div>

			<div className="flex flex-col gap-4">
				{canExportGif ? (
					<div className="flex flex-col gap-2">
						<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
							Format
						</span>
						<div className="rounded-xl border border-border/75 bg-background/80 p-1">
							<ToggleGroup
								type="single"
								size="sm"
								spacing={1}
								value={activeFormat}
								aria-label="Export file format"
								onValueChange={onFormatChange}
								className="grid w-full grid-cols-2"
							>
								<ToggleGroupItem value="png" className={INSPECTOR_TOGGLE_ITEM_CLASS}>
									<ImageIcon aria-hidden="true" className="size-3.5" />
									<span>Static PNG</span>
								</ToggleGroupItem>
								<ToggleGroupItem value="gif" className={INSPECTOR_TOGGLE_ITEM_CLASS}>
									<FilmIcon aria-hidden="true" className="size-3.5" />
									<span>Animated GIF</span>
								</ToggleGroupItem>
							</ToggleGroup>
						</div>
					</div>
				) : null}

				{activeFormat === "png" ? (
					<div className="flex flex-col gap-2">
						<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
							Inspection View
						</span>
						<div className="rounded-xl border border-border/75 bg-background/80 p-1">
							<ToggleGroup
								type="single"
								size="sm"
								spacing={1}
								value={zoomMode}
								disabled={!hasPreviewUrl}
								aria-label="Preview zoom level"
								onValueChange={onZoomChange}
								className="grid w-full grid-cols-2"
							>
								<ToggleGroupItem value="fit" className={INSPECTOR_TOGGLE_ITEM_CLASS}>
									<ZoomOutIcon aria-hidden="true" className="size-3.5" />
									<span>Fit View</span>
								</ToggleGroupItem>
								<ToggleGroupItem value="actual" className={INSPECTOR_TOGGLE_ITEM_CLASS}>
									<ZoomInIcon aria-hidden="true" className="size-3.5" />
									<span>Inspect 100%</span>
								</ToggleGroupItem>
							</ToggleGroup>
						</div>
					</div>
				) : (
					<>
						<div className="flex flex-col gap-2">
							<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
								Motion
							</span>
							<div className="rounded-xl border border-border/75 bg-background/80 p-1">
								<ToggleGroup
									type="single"
									size="sm"
									spacing={1}
									value={gifMode}
									aria-label="GIF playback motion"
									onValueChange={(nextValue) => {
										if (nextValue === "loop" || nextValue === "boomerang") {
											onGifModeChange(nextValue);
										}
									}}
									className="grid w-full grid-cols-2"
								>
									<ToggleGroupItem value="loop" className={INSPECTOR_TOGGLE_ITEM_CLASS}>
										<RepeatIcon aria-hidden="true" className="size-3.5" />
										<span>Loop</span>
									</ToggleGroupItem>
									<ToggleGroupItem value="boomerang" className={INSPECTOR_TOGGLE_ITEM_CLASS}>
										<ArrowLeftRightIcon aria-hidden="true" className="size-3.5" />
										<span>Boomerang</span>
									</ToggleGroupItem>
								</ToggleGroup>
							</div>
						</div>

						<div className="flex flex-col gap-2">
							<span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
								Speed
							</span>
							<div className="rounded-xl border border-border/75 bg-background/80 p-1">
								<ToggleGroup
									type="single"
									size="sm"
									spacing={1}
									value={gifPace}
									aria-label="GIF playback speed"
									onValueChange={(nextValue) => {
										if (nextValue === "fast" || nextValue === "normal" || nextValue === "slow") {
											onGifPaceChange(nextValue);
										}
									}}
									className="grid w-full grid-cols-3"
								>
									{GIF_PACE_OPTIONS.map((option) => (
										<ToggleGroupItem
											key={option.id}
											value={option.id}
											className="booth-tactile h-8 w-full rounded-lg border border-transparent px-2 font-mono text-xs text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground data-[state=on]:border-white/15 data-[state=on]:bg-surface-elevated data-[state=on]:text-foreground"
										>
											{option.label}
										</ToggleGroupItem>
									))}
								</ToggleGroup>
							</div>
						</div>
					</>
				)}
			</div>

			{/* Output Spec & Primary Export Actions */}
			<div className="flex flex-col gap-3.5 md:mt-auto">
				<Separator />

				<dl className="grid gap-1.5 rounded-xl border border-border/70 bg-background/60 px-3.5 py-2.5 font-mono text-xs">
					<div className="flex items-center justify-between gap-2">
						<dt className="text-muted-foreground">Output</dt>
						<dd className="truncate text-foreground uppercase">{outputTitle}</dd>
					</div>
					<div className="flex items-center justify-between gap-2">
						<dt className="text-muted-foreground">Dimensions</dt>
						<dd className="text-accent-silver tabular-nums">{displayDimensions}</dd>
					</div>
					<div className="flex items-center justify-between gap-2">
						<dt className="text-muted-foreground">File</dt>
						<dd className="text-accent-silver tabular-nums">
							{hasPreviewBlob ? fileSizeLabel : isRendering ? "Preparing..." : "—"}
						</dd>
					</div>
				</dl>

				<div className="grid grid-cols-[auto_1fr] gap-2 md:flex md:flex-col">
					<Button
						type="button"
						disabled={!hasPreviewBlob || isSharing}
						onClick={onDownload}
						className="booth-tactile order-2 h-10 w-full px-4 font-semibold md:order-1"
					>
						<span className="inline-grid place-items-center">
							<span
								aria-hidden={shareStatus !== "saved"}
								className={cn(
									"col-start-1 row-start-1 inline-flex items-center gap-2",
									shareStatus !== "saved" && "invisible",
								)}
							>
								<CheckIcon aria-hidden="true" className="size-4" />
								Saved {formatLabel}
							</span>
							<span
								aria-hidden={shareStatus === "saved"}
								className={cn(
									"col-start-1 row-start-1 inline-flex items-center gap-2",
									shareStatus === "saved" && "invisible",
								)}
							>
								<ExportPrintIcon aria-hidden="true" className="size-4" />
								Download {formatLabel}
							</span>
						</span>
					</Button>

					<Button
						type="button"
						variant="outline"
						disabled={!hasPreviewBlob || isSharing}
						onClick={onShare}
						className="booth-tactile order-1 h-10 w-full px-4 md:order-2"
					>
						<span className="inline-grid place-items-center">
							<span
								aria-hidden={shareStatus !== "shared"}
								className={cn(
									"col-start-1 row-start-1 inline-flex items-center gap-2",
									shareStatus !== "shared" && "invisible",
								)}
							>
								<CheckIcon aria-hidden="true" className="size-4 text-accent-glow" />
								Shared
							</span>
							<span
								aria-hidden={shareStatus === "shared"}
								className={cn(
									"col-start-1 row-start-1 inline-flex items-center gap-2",
									shareStatus === "shared" && "invisible",
								)}
							>
								<BoothShareIcon aria-hidden="true" className="size-4" />
								Share
							</span>
						</span>
					</Button>
				</div>
			</div>
		</aside>
	);
});
