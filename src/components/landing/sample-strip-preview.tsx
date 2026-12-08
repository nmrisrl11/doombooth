import { memo } from "react";

interface StripShotSpec {
	readonly code: string;
	readonly filterLabel: string;
	readonly filterStyle: string;
	readonly objectPosition: string;
}

const STRIP_SHOTS: readonly StripShotSpec[] = [
	{
		code: "01",
		filterLabel: "NATURAL",
		filterStyle: "contrast(1.06)",
		objectPosition: "50% 18%",
	},
	{
		code: "02",
		filterLabel: "EMERALD",
		filterStyle: "contrast(1.16) saturate(1.12) hue-rotate(-6deg)",
		objectPosition: "50% 24%",
	},
	{
		code: "03",
		filterLabel: "CHROME",
		filterStyle: "grayscale(1) contrast(1.28) brightness(1.04)",
		objectPosition: "50% 20%",
	},
	{
		code: "04",
		filterLabel: "IMAX NOIR",
		filterStyle: "contrast(1.3) saturate(0.75) brightness(0.92)",
		objectPosition: "50% 28%",
	},
];

export const SampleStripPreview = memo(function SampleStripPreview() {
	return (
		<div
			aria-hidden="true"
			className="relative mx-auto flex w-full max-w-md items-center justify-center py-1 select-none lg:max-w-72 lg:py-3"
		>
			{/* Ambient Latverian emerald aura behind showcase */}
			<div className="pointer-events-none absolute -inset-4 rounded-full bg-primary/20 blur-2xl lg:-inset-8 lg:blur-3xl" />

			{/* Balanced dark obsidian backing print silhouettes (fanned behind desktop vertical strip) */}
			<div className="pointer-events-none absolute inset-y-6 left-2 hidden w-56 -rotate-6 rounded-xl border border-accent-silver/15 bg-surface/65 shadow-2xl lg:block" />
			<div className="pointer-events-none absolute inset-y-6 right-2 hidden w-56 rotate-6 rounded-xl border border-primary/25 bg-surface/75 shadow-2xl lg:block" />

			{/* Adaptive Booth Strip: horizontal 4-frame filmstrip on mobile/tablet, elevated vertical 4-Cut on desktop */}
			<div className="relative z-10 w-full rounded-xl border border-accent-silver/35 bg-[#070a09] p-2.5 shadow-[0_24px_64px_rgba(0,0,0,0.88)] ring-1 ring-primary/25 lg:w-60 lg:-rotate-1 lg:p-3">
				<div className="grid grid-cols-4 gap-1.5 sm:gap-2 lg:flex lg:flex-col lg:gap-2">
					{STRIP_SHOTS.map((shot) => (
						<div
							key={shot.code}
							className="relative aspect-3/4 overflow-hidden rounded-md border border-accent-silver/25 bg-surface lg:aspect-3/2"
						>
							<img
								src="/images/sample-portrait.webp"
								alt=""
								draggable={false}
								width={320}
								height={213}
								style={{
									filter: shot.filterStyle,
									objectPosition: shot.objectPosition,
								}}
								className="pointer-events-none size-full object-cover select-none"
							/>
							<span className="absolute top-1 left-1 rounded bg-background/85 px-1 py-0.5 font-mono text-[8px] text-accent-glow lg:top-1.5 lg:left-1.5 lg:px-1.5 lg:text-[9px]">
								{shot.code}
							</span>
							<span className="absolute right-1 bottom-1 hidden rounded bg-background/80 px-1.5 py-0.5 font-mono text-[8px] text-accent-silver sm:inline lg:right-1.5 lg:bottom-1.5">
								{shot.filterLabel}
							</span>
						</div>
					))}
				</div>

				{/* Strip bottom plate */}
				<div className="mt-2 flex items-center justify-between border-t border-accent-silver/20 pt-2 lg:mt-2.5 lg:block lg:text-center">
					<div className="mx-auto mb-1 hidden h-0.5 w-8 bg-primary lg:block" />
					<p className="font-display text-xs font-bold tracking-[0.18em] text-foreground uppercase lg:text-sm">
						DOOMBOOTH
					</p>
					<p className="font-mono text-[9px] tracking-wider text-accent-silver lg:mt-0.5">
						DEC 2026 · EARTH-616
					</p>
				</div>
			</div>
		</div>
	);
});
