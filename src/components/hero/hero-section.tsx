import { CameraIcon, UploadIcon } from "lucide-react";
import { memo } from "react";
import { SampleStripPreview } from "@/components/hero/sample-strip-preview";
import { Button } from "@/components/ui/button";
import { APP_CONFIG } from "@/config/app";

interface HeroSectionProps {
	readonly onOpenCamera: () => void;
	readonly onOpenUpload: () => void;
}

export const HeroSection = memo(function HeroSection({
	onOpenCamera,
	onOpenUpload,
}: HeroSectionProps) {
	return (
		<section className="relative z-10 mx-auto flex min-h-[calc(100svh-8rem)] w-full max-w-6xl flex-1 items-center px-4 py-6 sm:px-6 lg:py-8">
			<div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-10">
				<div className="flex flex-col items-start text-left lg:col-span-7">
					<h1 className="max-w-xl font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
						{APP_CONFIG.tagline}
					</h1>

					<p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
						{APP_CONFIG.subtitle} Snap or upload photos, layer forged masks, arcane runes, and
						obsidian frames, and export full-resolution PNGs directly in your browser.
					</p>

					<div className="mt-7 flex flex-wrap items-center gap-3">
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

					<p className="mt-7 font-mono text-xs text-accent-silver">
						4-Cut Strip · 9:16 Story · 4:5 Poster · 2×2 Grid
					</p>
				</div>

				<div className="flex justify-center lg:col-span-5 lg:justify-end">
					<SampleStripPreview />
				</div>
			</div>
		</section>
	);
});
