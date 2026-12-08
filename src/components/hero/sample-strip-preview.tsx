import { memo } from "react";

interface PreviewFrameSpec {
	readonly code: string;
	readonly label: string;
	readonly tintClass: string;
}

const PREVIEW_FRAMES: readonly PreviewFrameSpec[] = [
	{
		code: "01/04",
		label: "OBSIDIAN",
		tintClass: "from-emerald-950/90 via-surface to-background",
	},
	{
		code: "02/04",
		label: "EMERALD",
		tintClass: "from-primary/35 via-emerald-950/80 to-background",
	},
	{
		code: "03/04",
		label: "CHROME",
		tintClass: "from-slate-700/50 via-surface-elevated to-background",
	},
	{
		code: "04/04",
		label: "GLITCH",
		tintClass: "from-emerald-900/60 via-surface to-red-950/40",
	},
];

export const SampleStripPreview = memo(function SampleStripPreview() {
	return (
		<div
			aria-hidden="true"
			className="relative mx-auto flex w-full max-w-70 items-center justify-center py-4 sm:max-w-75"
		>
			{/* Ambient Latverian emerald glow behind strip */}
			<div className="pointer-events-none absolute -inset-6 rounded-full bg-primary/20 blur-3xl" />

			{/* Back secondary card for physical photobooth print depth */}
			<div className="pointer-events-none absolute inset-y-6 -right-3 w-[88%] rotate-3 rounded-2xl border border-accent-silver/15 bg-surface/75 shadow-2xl" />

			{/* Front 4-Cut Obsidian Strip */}
			<div className="relative w-full -rotate-2 rounded-2xl border border-accent-silver/30 bg-[#070a09] p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
				<div className="flex flex-col gap-2.5">
					{PREVIEW_FRAMES.map((frame, index) => (
						<div
							key={frame.code}
							className={`relative aspect-4/3 overflow-hidden rounded-lg border border-accent-silver/25 bg-linear-to-br ${frame.tintClass}`}
						>
							{/* Subtle stylized visor/hood silhouette */}
							<svg
								viewBox="0 0 160 120"
								className="size-full opacity-90"
								xmlns="http://www.w3.org/2000/svg"
							>
								<circle cx="80" cy="48" r="26" fill="#0d1512" stroke="#cbd5e1" strokeWidth="1.5" />
								<path
									d="M36 118 C42 82 58 72 80 72 C102 72 118 82 124 118 Z"
									fill="#0a1f14"
									stroke="#22c55e"
									strokeOpacity="0.45"
									strokeWidth="1.5"
								/>
								{/* Glowing emerald eyes motif */}
								<polygon points="66,46 76,49 74,53 67,51" fill="#4ade80" />
								<polygon points="94,46 84,49 86,53 93,51" fill="#4ade80" />
								{index === 1 ? (
									<circle
										cx="126"
										cy="30"
										r="14"
										fill="none"
										stroke="#4ade80"
										strokeWidth="1.5"
										strokeDasharray="4 3"
									/>
								) : null}
								{index === 3 ? (
									<rect
										x="14"
										y="84"
										width="78"
										height="18"
										rx="4"
										fill="#070a09"
										stroke="#22c55e"
										strokeWidth="1.2"
									/>
								) : null}
								{index === 3 ? (
									<text
										x="53"
										y="96"
										textAnchor="middle"
										fill="#4ade80"
										fontSize="8"
										fontFamily="ui-monospace, monospace"
										fontWeight="700"
									>
										EARTH-616
									</text>
								) : null}
							</svg>

							{/* HUD frame index badge */}
							<span className="absolute top-1.5 left-1.5 rounded bg-background/80 px-1.5 py-0.5 font-mono text-[10px] text-accent-glow">
								{frame.code}
							</span>
							<span className="absolute right-1.5 bottom-1.5 rounded bg-background/75 px-1.5 py-0.5 font-mono text-[9px] text-accent-silver">
								{frame.label}
							</span>
						</div>
					))}
				</div>

				{/* Strip bottom plate */}
				<div className="mt-3 border-t border-accent-silver/20 pt-2.5 text-center">
					<div className="mx-auto mb-1.5 h-0.5 w-10 bg-primary" />
					<p className="font-display text-sm font-extrabold tracking-widest text-foreground">
						DOOMBOOTH
					</p>
					<p className="mt-0.5 font-mono text-[10px] tracking-wider text-accent-silver">
						DEC 2026 · EARTH-616
					</p>
				</div>
			</div>
		</div>
	);
});
