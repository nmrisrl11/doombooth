import { ArrowUpRightIcon } from "lucide-react";
import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LAYOUT_PRESETS } from "@/lib/layouts";
import { DOOMSDAY_THEME } from "@/themes/doomsday";
import type { LayoutId } from "@/themes/types";

interface FormatsSectionProps {
	readonly onSelectFormat: (layoutId: LayoutId) => void;
}

const USE_CASE_LABEL: Readonly<Record<LayoutId, string>> = {
	"strip-4": "Classic Booth Strip",
	"story-9-16": "IG Stories · TikTok · Reels",
	"poster-4-5": "Instagram Feed Poster",
	"grid-2-2": "Square Collage · X",
};

interface MockupTileSpec {
	readonly positionClass: string;
	readonly filter?: string;
}

const STRIP_MOCKUP_TILES: readonly MockupTileSpec[] = [
	{ positionClass: "object-[50%_18%]" },
	{ positionClass: "object-[50%_24%]", filter: "contrast(1.16) saturate(1.12) hue-rotate(-6deg)" },
	{ positionClass: "object-[50%_20%]", filter: "grayscale(1) contrast(1.26)" },
	{ positionClass: "object-[50%_26%]", filter: "contrast(1.28) saturate(0.75)" },
];

const GRID_MOCKUP_TILES: readonly MockupTileSpec[] = [
	{ positionClass: "object-[50%_18%]" },
	{ positionClass: "object-[50%_20%]", filter: "grayscale(1) contrast(1.24)" },
	{ positionClass: "object-[50%_24%]", filter: "contrast(1.16) hue-rotate(-6deg)" },
	{ positionClass: "object-[50%_26%]", filter: "contrast(1.26) saturate(0.75)" },
];

function MockupSampleImage({ positionClass, filter }: MockupTileSpec) {
	return (
		<img
			src="/images/sample-portrait.webp"
			alt=""
			draggable={false}
			loading="lazy"
			style={filter ? { filter } : undefined}
			className={`pointer-events-none size-full object-cover select-none ${positionClass}`}
		/>
	);
}

function FormatVisualMockup({ layoutId }: { readonly layoutId: LayoutId }) {
	if (layoutId === "strip-4") {
		return (
			<div className="flex h-52 w-20 flex-col overflow-hidden rounded-lg border border-accent-silver/35 bg-[#070a09] p-1.5 shadow-[4px_6px_0_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-2">
				<div className="grid min-h-0 flex-1 grid-rows-4 gap-1">
					{STRIP_MOCKUP_TILES.map((tile, idx) => (
						<div
							key={idx}
							className="min-h-0 overflow-hidden rounded-[3px] border border-accent-silver/20"
						>
							<MockupSampleImage {...tile} />
						</div>
					))}
				</div>
				<div className="shrink-0 pt-1 text-center font-display text-[7px] font-bold tracking-widest text-accent-silver uppercase">
					DOOMBOOTH
				</div>
			</div>
		);
	}

	if (layoutId === "story-9-16") {
		return (
			<div className="flex h-52 w-30 flex-col overflow-hidden rounded-lg border border-primary/45 bg-[#060d09] p-1.5 shadow-[4px_6px_0_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:rotate-1">
				<div className="shrink-0 pb-1 text-center font-mono text-[6px] tracking-widest text-accent-glow">
					EARTH-616
				</div>
				<div className="relative min-h-0 flex-1 overflow-hidden rounded-[3px] border border-accent-glow/35">
					<MockupSampleImage positionClass="object-top" filter="contrast(1.14) saturate(1.1)" />
					<span className="pointer-events-none absolute top-1 left-1 size-2 border-t border-l border-accent-glow" />
					<span className="pointer-events-none absolute top-1 right-1 size-2 border-t border-r border-accent-glow" />
					<span className="pointer-events-none absolute bottom-1 left-1 size-2 border-b border-l border-accent-glow" />
					<span className="pointer-events-none absolute right-1 bottom-1 size-2 border-r border-b border-accent-glow" />
				</div>
				<div className="shrink-0 pt-1.5 text-center font-regal text-[8px] font-bold tracking-[0.18em] text-foreground">
					DOOMBOOTH
				</div>
			</div>
		);
	}

	if (layoutId === "poster-4-5") {
		return (
			<div className="flex h-50 w-40 flex-col overflow-hidden rounded-lg border border-accent-silver/35 bg-[#050807] p-2 shadow-[4px_6px_0_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-1">
				<div className="relative min-h-0 flex-1 overflow-hidden rounded-[3px] border border-accent-silver/25">
					<MockupSampleImage positionClass="object-top" filter="contrast(1.22) saturate(0.85)" />
					<div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#050807]/80 via-transparent to-transparent" />
				</div>
				<div className="mt-1.5 shrink-0 border-t border-primary/50 pt-1 text-center">
					<p className="font-regal text-[9px] font-bold tracking-[0.2em] text-foreground">
						DOOMBOOTH
					</p>
					<p className="font-mono text-[6px] tracking-widest text-accent-silver">DEC 2026</p>
				</div>
			</div>
		);
	}

	return (
		<div className="flex h-44 w-44 flex-col overflow-hidden rounded-lg border border-accent-silver/35 bg-[#070a09] p-2 shadow-[4px_6px_0_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:rotate-1">
			<div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-1">
				{GRID_MOCKUP_TILES.map((tile, idx) => (
					<div
						key={idx}
						className="min-h-0 overflow-hidden rounded-[3px] border border-accent-silver/20"
					>
						<MockupSampleImage {...tile} />
					</div>
				))}
			</div>
			<div className="shrink-0 pt-1.5 text-center font-display text-[8px] font-bold tracking-[0.18em] text-accent-silver uppercase">
				DOOMBOOTH · 2×2
			</div>
		</div>
	);
}

export const FormatsSection = memo(function FormatsSection({
	onSelectFormat,
}: FormatsSectionProps) {
	return (
		<section
			id="formats"
			className="relative -mt-px flex min-h-dvh scroll-mt-16 flex-col justify-center overflow-hidden bg-background py-16 sm:py-24"
		>
			{/* Layered comic atmosphere (splash wash + Ben-Day halftone + radial speedlines) */}
			<img
				src="/images/frames/comic-splash-backdrop.webp"
				alt=""
				aria-hidden="true"
				draggable={false}
				loading="lazy"
				width={756}
				height={1344}
				className="pointer-events-none absolute inset-0 size-full object-cover object-center opacity-[0.22] saturate-90 select-none"
			/>
			<div
				aria-hidden="true"
				className="booth-comic-speedlines pointer-events-none absolute inset-0 opacity-100"
			/>
			<div
				aria-hidden="true"
				className="booth-comic-halftone pointer-events-none absolute inset-0 opacity-85"
			/>
			{/* Radial emerald-obsidian vignette & feathered top/bottom masks for seamless Hero -> Formats -> Footer flow */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-radial from-primary/16 via-[#070a09]/58 to-[#070a09]"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-[#070a09] via-[#070a09]/80 to-transparent"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-[#070a09] via-[#070a09]/80 to-transparent"
			/>

			<div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6">
				<div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
					<div>
						<h2 className="font-display text-4xl leading-none font-bold tracking-wide text-foreground uppercase sm:text-5xl">
							Pick Your Format<span className="text-primary">.</span>
						</h2>
						<p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
							Select a canvas to launch straight into the booth.
						</p>
					</div>
					<span className="font-mono text-xs tracking-wider text-accent-silver">
						{DOOMSDAY_THEME.frames.length} FRAMES · {DOOMSDAY_THEME.filters.length} FILTERS ·{" "}
						{DOOMSDAY_THEME.stickers.length} STICKERS
					</span>
				</div>

				<div className="booth-formats-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
					{LAYOUT_PRESETS.map((preset) => (
						<button
							key={preset.id}
							type="button"
							onClick={() => onSelectFormat(preset.id)}
							className="booth-format-card group text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
						>
							{/* Concentric radius: outer rounded-2xl (16px) with p-2 (8px) -> inner rounded-xl (12px) */}
							<Card className="flex h-full flex-col gap-0 rounded-2xl border border-white/16 bg-[#1a221f] p-2 shadow-[0_14px_34px_rgba(0,0,0,0.55),4px_4px_0_rgba(0,0,0,0.45)] ring-0 transition-[border-color,box-shadow] duration-200 group-hover:border-white/28 group-hover:shadow-[0_20px_44px_rgba(0,0,0,0.75)]">
								{/* Flush concentric visual mockup stage */}
								<div className="relative flex h-64 items-center justify-center overflow-hidden rounded-xl border border-white/8 bg-background/90 p-4">
									<div
										aria-hidden="true"
										className="booth-comic-halftone pointer-events-none absolute inset-0 opacity-45"
									/>
									<div className="relative z-10">
										<FormatVisualMockup layoutId={preset.id} />
									</div>
								</div>

								{/* Clean card metadata footer */}
								<div className="flex flex-1 flex-col gap-1.5 px-2.5 pt-3.5 pb-2">
									<div className="flex items-center justify-between gap-2">
										<Badge variant="secondary" className="font-mono text-[10px]">
											{preset.slotCount === 1 ? "1 SHOT" : `${preset.slotCount} SHOTS`}
										</Badge>
										<ArrowUpRightIcon
											aria-hidden="true"
											className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-glow"
										/>
									</div>
									<h3 className="mt-1 font-display text-2xl font-bold tracking-wide text-foreground uppercase">
										{preset.name}
									</h3>
									<div className="flex items-center justify-between text-xs text-muted-foreground">
										<span>{USE_CASE_LABEL[preset.id]}</span>
										<span className="font-mono text-[11px] text-accent-silver">
											{preset.width}×{preset.height}
										</span>
									</div>
								</div>
							</Card>
						</button>
					))}
				</div>
			</div>
		</section>
	);
});
