import { memo } from "react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Separator } from "@/components/ui/separator";
import { APP_CONFIG } from "@/config/app";

interface BoothFooterProps {
	readonly onOpenCamera: () => void;
	readonly onOpenUpload: () => void;
	readonly onOpenPrivacy: () => void;
}

export const BoothFooter = memo(function BoothFooter({
	onOpenCamera,
	onOpenUpload,
	onOpenPrivacy,
}: BoothFooterProps) {
	return (
		<footer className="booth-safe-bottom relative z-10 bg-[#050807]">
			<Separator className="bg-border/70" />

			<div className="mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6 sm:pt-14 sm:pb-8">
				{/* Upper studio band */}
				<div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
					<div className="flex max-w-sm flex-col gap-3">
						<BrandLogo size="md" />
						<p className="text-sm leading-relaxed text-muted-foreground">
							{APP_CONFIG.tagline} A free, browser-native photobooth for 4-cut strips, Stories, and
							posters — zero accounts, zero uploads.
						</p>
					</div>

					<div className="flex flex-wrap gap-12 sm:gap-16">
						<div className="flex flex-col gap-3">
							<span className="font-mono text-[11px] tracking-widest text-accent-silver uppercase">
								Booth
							</span>
							<nav aria-label="Booth shortcuts" className="flex flex-col items-start gap-2 text-sm">
								<button
									type="button"
									onClick={onOpenCamera}
									className="text-muted-foreground transition-colors hover:text-foreground"
								>
									Open Camera
								</button>
								<button
									type="button"
									onClick={onOpenUpload}
									className="text-muted-foreground transition-colors hover:text-foreground"
								>
									Upload Photo
								</button>
								<a
									href="#formats"
									className="text-muted-foreground transition-colors hover:text-foreground"
								>
									Export Formats
								</a>
							</nav>
						</div>

						<div className="flex flex-col gap-3">
							<span className="font-mono text-[11px] tracking-widest text-accent-silver uppercase">
								Trust
							</span>
							<nav aria-label="Privacy links" className="flex flex-col items-start gap-2 text-sm">
								<button
									type="button"
									onClick={onOpenPrivacy}
									className="text-muted-foreground transition-colors hover:text-foreground"
								>
									Privacy &amp; Local Processing
								</button>
								<span className="text-muted-foreground">100% Client-Side Canvas</span>
							</nav>
						</div>
					</div>
				</div>

				<Separator className="my-8 bg-border/50" />

				{/* Bottom legal & privacy colophon */}
				<div className="flex flex-col justify-between gap-2 text-xs text-muted-foreground md:flex-row md:items-center">
					<p>{APP_CONFIG.privacyNote}</p>
					<p>{APP_CONFIG.disclaimer}</p>
				</div>
			</div>
		</footer>
	);
});
