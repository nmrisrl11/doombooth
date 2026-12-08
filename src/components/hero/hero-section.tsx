import { CameraIcon, ShieldCheckIcon, SparklesIcon, UploadIcon } from "lucide-react";
import { memo } from "react";
import { SampleStripPreview } from "@/components/hero/sample-strip-preview";
import { Button } from "@/components/ui/button";
import { APP_CONFIG } from "@/config/app";

interface HeroSectionProps {
	readonly onOpenCamera: () => void;
	readonly onOpenUpload: () => void;
}

const FORMAT_PILLS: readonly string[] = ["4-Cut Strip", "9:16 Story", "4:5 Poster", "2×2 Grid"];

export const HeroSection = memo(function HeroSection({
	onOpenCamera,
	onOpenUpload,
}: HeroSectionProps) {
	return (
		<section className="relative z-10 mx-auto flex min-h-[calc(100svh-8.5rem)] w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 lg:py-14">
			<div className="grid w-full items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
				<div className="flex flex-col items-start text-left">
					<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs text-accent-silver">
						<SparklesIcon aria-hidden="true" className="size-3.5 text-accent-glow" />
						<span>DEC 2026 · BROWSER PHOTOBOOTH</span>
					</div>

					<h1 className="max-w-xl font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
						{APP_CONFIG.tagline}
					</h1>

					<p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
						{APP_CONFIG.subtitle} Snap or upload photos, layer forged masks, arcane runes, and
						obsidian frames, and export crisp PNGs in seconds.
					</p>

					<div className="mt-8 flex flex-wrap items-center gap-3">
						<Button size="lg" onClick={onOpenCamera} className="booth-tactile h-11 px-6 text-sm">
							<CameraIcon aria-hidden="true" />
							Open Booth
						</Button>
						<Button
							size="lg"
							variant="outline"
							onClick={onOpenUpload}
							className="booth-tactile h-11 px-6 text-sm"
						>
							<UploadIcon aria-hidden="true" />
							Upload Photo
						</Button>
					</div>

					<ul
						aria-label="Supported export formats"
						className="mt-8 flex flex-wrap items-center gap-2"
					>
						{FORMAT_PILLS.map((label) => (
							<li
								key={label}
								className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs text-accent-silver"
							>
								{label}
							</li>
						))}
					</ul>

					<p className="mt-6 inline-flex items-center gap-2 text-xs text-muted-foreground">
						<ShieldCheckIcon aria-hidden="true" className="size-4 shrink-0 text-accent-glow" />
						<span>Zero sign-up · Renders 100% locally in your browser.</span>
					</p>
				</div>

				<div className="flex justify-center lg:justify-end">
					<SampleStripPreview />
				</div>
			</div>
		</section>
	);
});
