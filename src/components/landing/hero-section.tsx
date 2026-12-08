import { CameraIcon, UploadIcon } from "lucide-react";
import { memo } from "react";
import { SampleStripPreview } from "@/components/landing/sample-strip-preview";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface HeroSectionProps {
	readonly onOpenCamera: () => void;
	readonly onOpenUpload: () => void;
}

export const HeroSection = memo(function HeroSection({
	onOpenCamera,
	onOpenUpload,
}: HeroSectionProps) {
	return (
		<section className="relative overflow-hidden">
			{/* Optimized WebP Doomsday incursion backdrop */}
			<img
				src="/images/hero-backdrop.webp"
				alt=""
				aria-hidden="true"
				draggable={false}
				fetchPriority="high"
				width={1600}
				height={900}
				className="pointer-events-none absolute inset-0 size-full object-cover object-right opacity-85 select-none"
			/>
			{/* Directional obsidian scrims blending seamlessly into pure #070a09 at the bottom */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#070a09] via-[#070a09]/82 to-[#070a09]/35"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#070a09] via-[#070a09]/25 to-[#070a09]/55"
			/>
			<div
				aria-hidden="true"
				className="booth-halftone pointer-events-none absolute inset-0 opacity-50"
			/>

			<div className="relative z-10 mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl items-center px-4 py-6 sm:px-6 lg:py-12">
				<div className="grid w-full items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-8">
					<div className="order-2 flex flex-col items-start text-left lg:order-1 lg:col-span-7">
						<h1 className="font-display text-4xl leading-[0.94] font-bold tracking-tight text-foreground uppercase sm:text-6xl lg:text-7xl">
							Step into
							<br />
							the Incursion<span className="text-primary">.</span>
						</h1>

						<p className="mt-4 max-w-md text-sm leading-relaxed text-accent-silver sm:mt-5 sm:text-lg">
							Snap 4-cut strips, Stories, and posters with forged masks, runes, and cinema frames.
							Free, instant, and 100% local in your browser.
						</p>

						<div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
							<Button
								size="lg"
								onClick={onOpenCamera}
								className="booth-tactile h-11 px-6 text-sm font-semibold shadow-[0_0_28px_rgba(22,163,74,0.35)] sm:h-12 sm:px-7 sm:text-base"
							>
								<CameraIcon data-icon="inline-start" aria-hidden="true" />
								Open Camera
							</Button>
							<Button
								size="lg"
								variant="ghost"
								onClick={onOpenUpload}
								className="booth-tactile h-11 px-4 text-sm text-accent-silver hover:bg-surface/70 hover:text-foreground sm:h-12"
							>
								<UploadIcon data-icon="inline-start" aria-hidden="true" />
								Upload Photo
							</Button>
						</div>

						<div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] text-muted-foreground sm:mt-7 sm:gap-x-3.5 sm:text-xs">
							<span>No sign-up</span>
							<Separator orientation="vertical" className="h-3.5 bg-border" />
							<span>Zero server uploads</span>
							<Separator orientation="vertical" className="h-3.5 bg-border" />
							<span>Full-res PNG export</span>
						</div>
					</div>

					<div className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end">
						<SampleStripPreview />
					</div>
				</div>
			</div>
		</section>
	);
});
