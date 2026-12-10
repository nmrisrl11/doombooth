import { memo, useCallback, useEffect, useRef, useState } from "react";
import { resolveAssetUrl } from "@/lib/assets";
import { cn } from "@/lib/utils";

interface ShowcaseLook {
	readonly id: string;
	readonly label: string;
	readonly shortLabel: string;
	readonly backdropSrc: string;
	readonly backdropPosition: string;
	readonly topTagline: string;
	readonly footerKicker?: string;
	readonly stamp: string;
	readonly titleFontClass: string;
	readonly accentBarClass: string;
	readonly borderClass: string;
	readonly slotBorderClass: string;
	readonly stampClass: string;
	readonly isComic?: boolean;
	readonly shots: readonly {
		readonly code: string;
		readonly filterStyle: string;
		readonly objectPosition: string;
	}[];
}

const SHOWCASE_LOOKS: readonly ShowcaseLook[] = [
	{
		id: "doom-sovereign",
		label: "Doom Sovereign",
		shortLabel: "Sovereign",
		backdropSrc: resolveAssetUrl("/images/frames/doom-sovereign-backdrop.webp"),
		backdropPosition: "object-top",
		topTagline: "LATVERIAN SOVEREIGN",
		stamp: "DOOMSDAY · DEC 2026",
		titleFontClass: "font-regal",
		accentBarClass: "bg-primary",
		borderClass: "border-primary/50 ring-primary/25",
		slotBorderClass: "border-accent-glow/55",
		stampClass: "text-emerald-300",
		shots: [
			{
				code: "01",
				filterStyle: "contrast(1.18) saturate(1.14) hue-rotate(-8deg)",
				objectPosition: "50% 18%",
			},
			{
				code: "02",
				filterStyle: "contrast(1.12) brightness(1.02)",
				objectPosition: "50% 24%",
			},
			{
				code: "03",
				filterStyle: "grayscale(1) contrast(1.28) brightness(1.04)",
				objectPosition: "50% 20%",
			},
			{
				code: "04",
				filterStyle: "contrast(1.24) saturate(1.16) hue-rotate(-6deg)",
				objectPosition: "50% 28%",
			},
		],
	},
	{
		id: "comic-splash",
		label: "Comic Splash #616",
		shortLabel: "Comic",
		backdropSrc: resolveAssetUrl("/images/frames/comic-splash-backdrop.webp"),
		backdropPosition: "object-top",
		topTagline: "ISSUE #616 · COLLECTOR EDITION",
		stamp: "EARTH-616 · DOOMSDAY",
		titleFontClass: "font-display",
		accentBarClass: "bg-amber-400",
		borderClass: "border-amber-400/55 ring-amber-400/20",
		slotBorderClass: "border-[#090b0a]",
		stampClass: "bg-amber-400 px-2 py-0.5 font-bold text-[#090b0a]",
		isComic: true,
		shots: [
			{
				code: "01",
				filterStyle: "contrast(1.32) saturate(1.28)",
				objectPosition: "50% 18%",
			},
			{
				code: "02",
				filterStyle: "contrast(1.28) saturate(1.22) sepia(0.14)",
				objectPosition: "50% 22%",
			},
			{
				code: "03",
				filterStyle: "contrast(1.36) saturate(1.15)",
				objectPosition: "50% 20%",
			},
			{
				code: "04",
				filterStyle: "contrast(1.3) saturate(1.3)",
				objectPosition: "50% 26%",
			},
		],
	},
	{
		id: "star-steel",
		label: "Star-Spangled Steel",
		shortLabel: "Steel",
		backdropSrc: resolveAssetUrl("/images/frames/star-steel-backdrop.webp"),
		backdropPosition: "object-bottom",
		topTagline: "FIRST AVENGER · VIBRANIUM",
		stamp: "SHIELD PROTOCOL · DEC 2026",
		titleFontClass: "font-display",
		accentBarClass: "bg-sky-400",
		borderClass: "border-sky-400/50 ring-sky-400/20",
		slotBorderClass: "border-sky-300/50",
		stampClass: "text-sky-200",
		shots: [
			{
				code: "01",
				filterStyle: "contrast(1.12) saturate(1.08)",
				objectPosition: "50% 18%",
			},
			{
				code: "02",
				filterStyle: "contrast(1.22) saturate(0.88) brightness(1.02)",
				objectPosition: "50% 24%",
			},
			{
				code: "03",
				filterStyle: "contrast(1.18) saturate(1.1)",
				objectPosition: "50% 20%",
			},
			{
				code: "04",
				filterStyle: "grayscale(1) contrast(1.25)",
				objectPosition: "50% 28%",
			},
		],
	},
	{
		id: "imax-poster",
		label: "IMAX Theatrical",
		shortLabel: "IMAX",
		backdropSrc: resolveAssetUrl("/images/frames/imax-backdrop.webp"),
		backdropPosition: "object-bottom",
		topTagline: "FILMED FOR IMAX · MULTIVERSE EVENT",
		footerKicker: "STEP INTO THE INCURSION",
		stamp: "ONLY IN THEATERS · DEC 2026",
		titleFontClass: "font-regal",
		accentBarClass: "bg-accent-glow",
		borderClass: "border-accent-silver/45 ring-accent-glow/25",
		slotBorderClass: "border-slate-200/45",
		stampClass: "text-slate-100",
		shots: [
			{
				code: "01",
				filterStyle: "contrast(1.12) saturate(0.92)",
				objectPosition: "50% 18%",
			},
			{
				code: "02",
				filterStyle: "contrast(1.26) saturate(0.75) brightness(0.94)",
				objectPosition: "50% 24%",
			},
			{
				code: "03",
				filterStyle: "grayscale(1) contrast(1.28) brightness(1.04)",
				objectPosition: "50% 20%",
			},
			{
				code: "04",
				filterStyle: "contrast(1.2) saturate(0.82) brightness(0.95)",
				objectPosition: "50% 28%",
			},
		],
	},
];

export const SampleStripPreview = memo(function SampleStripPreview() {
	const [activeIndex, setActiveIndex] = useState(0);
	const [flashKey, setFlashKey] = useState(0);
	const flashTimerRef = useRef<number | null>(null);

	useEffect(() => {
		return () => {
			if (flashTimerRef.current !== null) {
				window.clearTimeout(flashTimerRef.current);
			}
		};
	}, []);

	const triggerSnapTo = useCallback((nextIndex: number) => {
		setActiveIndex(nextIndex);
		setFlashKey((prev) => prev + 1);
		if (flashTimerRef.current !== null) {
			window.clearTimeout(flashTimerRef.current);
		}
		flashTimerRef.current = window.setTimeout(() => {
			setFlashKey(0);
		}, 200);
	}, []);

	const handleCycleClick = useCallback(() => {
		triggerSnapTo((activeIndex + 1) % SHOWCASE_LOOKS.length);
	}, [activeIndex, triggerSnapTo]);

	const activeLook = SHOWCASE_LOOKS[activeIndex];

	return (
		<div className="relative mx-auto flex w-full max-w-82.5 flex-col items-center gap-4 select-none sm:max-w-94 lg:max-w-98">
			{/* Compact 2x2 Grid Print Stage with Fanned Backings & Orbiting Die-Cut Relics */}
			<div className="relative flex w-full items-center justify-center px-3 py-2 sm:px-5 sm:py-3">
				{/* Ambient Latverian emerald aura behind showcase */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -inset-4 rounded-full bg-primary/18 blur-2xl sm:-inset-8 sm:blur-3xl"
				/>

				{/* Fanned obsidian backing print silhouettes (responsive on tablet & desktop) */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-7 inset-y-4 hidden -rotate-5 rounded-2xl border border-accent-silver/15 bg-surface/65 shadow-2xl sm:block"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-7 inset-y-4 hidden rotate-5 rounded-2xl border border-primary/25 bg-surface/75 shadow-2xl sm:block"
				/>

				{/* Orbiting Die-Cut WebP Relics (responsive sizing across mobile, tablet, desktop) */}
				<img
					src={resolveAssetUrl("/images/stickers/monarch-mask.webp")}
					alt=""
					aria-hidden="true"
					crossOrigin="anonymous"
					draggable={false}
					width={68}
					height={90}
					className="booth-relic-float pointer-events-none absolute -top-2 left-0 z-20 w-10 drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)] select-none sm:-top-3 sm:left-1 sm:w-13 lg:w-14"
				/>
				<img
					src={resolveAssetUrl("/images/stickers/star-shield.webp")}
					alt=""
					aria-hidden="true"
					crossOrigin="anonymous"
					draggable={false}
					width={64}
					height={64}
					className="booth-relic-float-delayed pointer-events-none absolute top-1/3 -right-1 z-20 w-10 drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)] select-none sm:right-0 sm:w-13 lg:w-14"
				/>
				<img
					src={resolveAssetUrl("/images/stickers/time-amulet.webp")}
					alt=""
					aria-hidden="true"
					crossOrigin="anonymous"
					draggable={false}
					width={72}
					height={57}
					className="booth-relic-float-slow pointer-events-none absolute bottom-10 -left-1 z-20 w-11 drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)] select-none sm:bottom-12 sm:left-0 sm:w-14 lg:w-15"
				/>

				{/* Clickable Live 2x2 Grid Print */}
				<button
					type="button"
					onClick={handleCycleClick}
					aria-label={`Previewing ${activeLook.label} frame. Click to switch frame style.`}
					title="Tap to snap through live frame styles"
					className={cn(
						"booth-tactile group relative z-10 w-full cursor-pointer overflow-hidden rounded-xl border bg-[#070a09] p-3 text-left shadow-[0_24px_64px_rgba(0,0,0,0.88)] ring-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:-rotate-1 sm:p-3.5",
						activeLook.borderClass,
					)}
				>
					{/* Live full-bleed frame artwork backdrop */}
					<img
						src={activeLook.backdropSrc}
						alt=""
						aria-hidden="true"
						crossOrigin="anonymous"
						fetchPriority="high"
						draggable={false}
						width={400}
						height={400}
						className={cn(
							"pointer-events-none absolute inset-0 size-full object-cover opacity-85 select-none",
							activeLook.backdropPosition,
						)}
					/>
					{/* Subtle top & bottom adaptive legibility scrims (matching Canvas 2D renderer) */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-linear-to-b from-[#050807]/80 to-transparent"
					/>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-[#050807]/92 via-[#050807]/60 to-transparent"
					/>

					{/* Crisp shutter flash on tap */}
					{flashKey > 0 ? (
						<div
							key={flashKey}
							aria-hidden="true"
							className="booth-shutter-flash pointer-events-none absolute inset-0 z-30"
						/>
					) : null}

					{/* Top Frame Tagline */}
					<p
						aria-hidden="true"
						className="relative z-10 mb-2 text-center font-mono text-[8px] font-semibold tracking-[0.2em] text-slate-100/90 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:text-[9px]"
					>
						{activeLook.topTagline}
					</p>

					{/* 2x2 Photo Grid */}
					<div aria-hidden="true" className="relative z-10 grid grid-cols-2 gap-2">
						{activeLook.shots.map((shot) => (
							<div
								key={shot.code}
								className={cn(
									"relative aspect-square overflow-hidden border bg-surface",
									activeLook.isComic
										? "rounded-none border-2 border-[#090b0a] shadow-[3px_3px_0_#090b0a]"
										: cn("rounded-md", activeLook.slotBorderClass),
								)}
							>
								<img
									src="/images/sample-portrait.webp"
									alt=""
									aria-hidden="true"
									draggable={false}
									width={220}
									height={220}
									style={{
										filter: shot.filterStyle,
										objectPosition: shot.objectPosition,
									}}
									className="pointer-events-none size-full object-cover transition-[filter] duration-200 select-none"
								/>
								<span className="absolute top-1.5 left-1.5 rounded bg-background/80 px-1.5 py-0.5 font-mono text-[8px] text-accent-glow">
									{shot.code}
								</span>
							</div>
						))}
					</div>

					{/* Frame Bottom Plate (matches real Canvas 2D footer styling) */}
					<div
						aria-hidden="true"
						className={cn(
							"relative z-10 mt-2.5 text-center",
							activeLook.isComic
								? "border-2 border-[#090b0a] bg-[#0f1412] px-2 py-2 shadow-[3px_3px_0_#090b0a]"
								: "pt-1",
						)}
					>
						{activeLook.footerKicker ? (
							<p className="mb-0.5 font-mono text-[8px] font-semibold tracking-[0.18em] text-slate-200/90 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
								{activeLook.footerKicker}
							</p>
						) : null}
						<p
							className={cn(
								"text-sm font-bold tracking-[0.18em] text-foreground uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:text-base",
								activeLook.titleFontClass,
							)}
						>
							DOOMBOOTH
						</p>
						{!activeLook.isComic ? (
							<div className={cn("mx-auto my-1 h-0.5 w-8", activeLook.accentBarClass)} />
						) : null}
						<p
							className={cn(
								"inline-block font-mono text-[9px] font-semibold tracking-wider uppercase",
								activeLook.isComic ? "mt-1" : "drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]",
								activeLook.stampClass,
							)}
						>
							{activeLook.stamp}
						</p>
					</div>
				</button>
			</div>

			{/* Single-row non-wrapping Frame Switcher Pill Bar */}
			<div
				role="group"
				aria-label="Preview frame style"
				className="relative z-10 inline-flex max-w-full flex-nowrap items-center gap-1 rounded-full border border-border/80 bg-background/85 p-1 backdrop-blur-md"
			>
				{SHOWCASE_LOOKS.map((look, index) => {
					const isActive = index === activeIndex;
					return (
						<button
							key={look.id}
							type="button"
							onClick={() => triggerSnapTo(index)}
							aria-label={`Preview ${look.label} frame`}
							aria-pressed={isActive}
							className={cn(
								"booth-tactile shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap uppercase sm:px-3 sm:text-[11px]",
								isActive
									? "border-white/15 bg-surface-elevated text-foreground"
									: "border-transparent text-muted-foreground hover:text-foreground",
							)}
						>
							{look.shortLabel}
						</button>
					);
				})}
			</div>
		</div>
	);
});
