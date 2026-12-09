import { ArrowUpIcon } from "lucide-react";
import { memo, useCallback } from "react";
import { BrandLogo } from "@/components/brand/brand-logo";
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
	const handleBackToTop = useCallback(() => {
		const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
			? "auto"
			: "smooth";
		window.scrollTo({ top: 0, behavior });
	}, []);

	return (
		<footer className="booth-safe-bottom relative z-10 border-t border-border/55 bg-background">
			<div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
				{/* Row 1: Brand + 1-line tagline on left, compact inline shortcuts on right */}
				<div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
					<div className="flex flex-col gap-1.5">
						<BrandLogo size="sm" />
						<p className="text-xs text-muted-foreground">
							{APP_CONFIG.tagline} Browser-native photobooth — zero accounts, zero uploads.
						</p>
					</div>

					<nav
						aria-label="Footer shortcuts"
						className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground"
					>
						<button
							type="button"
							onClick={onOpenCamera}
							className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
						>
							Open Camera
						</button>
						<button
							type="button"
							onClick={onOpenUpload}
							className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
						>
							Upload
						</button>
						<a
							href="#formats"
							className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
						>
							Formats
						</a>
						<a
							href="#stickers"
							className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
						>
							Stickers
						</a>
						<button
							type="button"
							onClick={onOpenPrivacy}
							className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
						>
							Privacy
						</button>
					</nav>
				</div>

				{/* Row 2: Compact legal/privacy colophon + Back to top */}
				<div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-border/45 pt-5 text-[11px] text-muted-foreground sm:flex-row sm:items-center">
					<p className="leading-relaxed">
						{APP_CONFIG.privacyNote}{" "}
						<span aria-hidden="true" className="mx-1 text-border">
							·
						</span>{" "}
						{APP_CONFIG.disclaimer}
					</p>

					<button
						type="button"
						onClick={handleBackToTop}
						aria-label="Back to top"
						className="booth-tactile inline-flex shrink-0 items-center gap-1 rounded-full border border-border/70 bg-surface/60 px-2.5 py-1 font-mono text-[10px] tracking-wider text-accent-silver uppercase hover:border-white/15 hover:bg-surface-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						<span>Top</span>
						<ArrowUpIcon aria-hidden="true" className="size-3" />
					</button>
				</div>
			</div>
		</footer>
	);
});
