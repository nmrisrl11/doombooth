import { memo } from "react";

interface PreviewFrameSpec {
	readonly code: string;
	readonly label: string;
	readonly tintClass: string;
}

const PREVIEW_FRAMES: readonly PreviewFrameSpec[] = [
	{
		code: "01",
		label: "OBSIDIAN",
		tintClass: "from-emerald-950/85 via-surface to-background",
	},
	{
		code: "02",
		label: "EMERALD",
		tintClass: "from-primary/35 via-emerald-950/80 to-background",
	},
	{
		code: "03",
		label: "CHROME",
		tintClass: "from-slate-700/45 via-surface-elevated to-background",
	},
	{
		code: "04",
		label: "GLITCH",
		tintClass: "from-emerald-900/55 via-surface to-red-950/40",
	},
];

export const SampleStripPreview = memo(function SampleStripPreview() {
	return (
		<div
			aria-hidden="true"
			className="relative mx-auto flex w-full max-w-58 items-center justify-center py-2 sm:max-w-62"
		>
			{/* Ambient Latverian emerald glow behind strip */}
			<div className="pointer-events-none absolute -inset-6 rounded-full bg-primary/20 blur-3xl" />

			{/* Back secondary print card */}
			<div className="pointer-events-none absolute inset-y-4 -right-2.5 w-[88%] rotate-3 rounded-xl border border-accent-silver/15 bg-surface/75 shadow-2xl" />

			{/* Front 4-Cut Obsidian Strip */}
			<div className="relative w-full -rotate-2 rounded-xl border border-accent-silver/30 bg-[#070a09] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
				<div className="flex flex-col gap-2">
					{PREVIEW_FRAMES.map((frame, index) => (
						<div
							key={frame.code}
							className={`relative aspect-3/2 overflow-hidden rounded-md border border-accent-silver/25 bg-linear-to-br ${frame.tintClass}`}
						>
							<svg
								viewBox="0 0 180 120"
								className="size-full opacity-95"
								xmlns="http://www.w3.org/2000/svg"
							>
								{/* Angular forged mask & hooded cloak motif */}
								<path
									d="M44 120 C48 84 65 72 90 72 C115 72 132 84 136 120 Z"
									fill="#092113"
									stroke="#22c55e"
									strokeOpacity="0.4"
									strokeWidth="1.5"
								/>
								<path
									d="M90 18 L114 29 L117 58 L107 79 L90 88 L73 79 L63 58 L66 29 Z"
									fill="#141e1b"
									stroke="#cbd5e1"
									strokeOpacity="0.7"
									strokeWidth="1.5"
								/>
								<polygon points="73,47 86,51 83,56 74,53" fill="#4ade80" />
								<polygon points="107,47 94,51 97,56 106,53" fill="#4ade80" />
								{index === 1 ? (
									<circle
										cx="144"
										cy="30"
										r="13"
										fill="none"
										stroke="#4ade80"
										strokeWidth="1.5"
										strokeDasharray="4 3"
									/>
								) : null}
								{index === 3 ? (
									<>
										<rect
											x="14"
											y="86"
											width="74"
											height="17"
											rx="3"
											fill="#070a09"
											stroke="#22c55e"
											strokeWidth="1.2"
										/>
										<text
											x="51"
											y="97.5"
											textAnchor="middle"
											fill="#4ade80"
											fontSize="8"
											fontFamily="ui-monospace, monospace"
											fontWeight="700"
										>
											EARTH-616
										</text>
									</>
								) : null}
							</svg>

							<span className="absolute top-1.5 left-1.5 rounded bg-background/85 px-1.5 py-0.5 font-mono text-[9px] text-accent-glow">
								{frame.code}
							</span>
							<span className="absolute right-1.5 bottom-1.5 rounded bg-background/80 px-1.5 py-0.5 font-mono text-[8px] text-accent-silver">
								{frame.label}
							</span>
						</div>
					))}
				</div>

				{/* Strip bottom plate */}
				<div className="mt-2.5 border-t border-accent-silver/20 pt-2 text-center">
					<div className="mx-auto mb-1 h-0.5 w-8 bg-primary" />
					<p className="font-display text-xs font-extrabold tracking-widest text-foreground">
						DOOMBOOTH
					</p>
					<p className="mt-0.5 font-mono text-[9px] tracking-wider text-accent-silver">
						DEC 2026 · EARTH-616
					</p>
				</div>
			</div>
		</div>
	);
});
