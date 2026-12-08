import { CameraIcon, ShieldCheckIcon, SparklesIcon, UploadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_CONFIG } from "@/config/app";

export function App() {
	return (
		<div className="relative flex min-h-dvh flex-col overflow-hidden bg-background text-foreground">
			<div
				aria-hidden="true"
				className="booth-stage-glow pointer-events-none absolute inset-x-0 top-0 h-96"
			/>

			<header className="relative z-10 border-b border-border/80 bg-background/80 backdrop-blur-sm">
				<div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
					<div className="flex items-center gap-2.5">
						<img src="/favicon.svg" alt="" className="size-8 rounded-md" />
						<span className="font-display text-lg font-extrabold tracking-wider text-foreground">
							{APP_CONFIG.name}
						</span>
					</div>
					<span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-accent-glow">
						TIMELINE // EARTH-616
					</span>
				</div>
			</header>

			<main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
				<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs text-accent-silver">
					<SparklesIcon className="size-3.5 text-accent-glow" />
					DEC 2026 · BROWSER PHOTOBOOTH
				</div>

				<h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl">
					{APP_CONFIG.tagline}
				</h1>

				<p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
					{APP_CONFIG.subtitle} Snap 4-cut strips, 9:16 Story overlays, and 4:5 posters with custom
					obsidian frames, filters, and vector stickers.
				</p>

				<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
					<Button size="lg">
						<CameraIcon />
						Open Booth
					</Button>
					<Button size="lg" variant="outline">
						<UploadIcon />
						Upload Photo
					</Button>
				</div>

				<div className="mt-10 inline-flex items-center gap-2 text-xs text-muted-foreground">
					<ShieldCheckIcon className="size-4 text-accent-glow" />
					<span>{APP_CONFIG.privacyNote}</span>
				</div>
			</main>

			<footer className="relative z-10 border-t border-border/80 px-4 py-4 text-center text-xs text-muted-foreground">
				{APP_CONFIG.disclaimer}
			</footer>
		</div>
	);
}
