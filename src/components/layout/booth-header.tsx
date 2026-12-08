import { memo } from "react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { cn } from "@/lib/utils";
import type { BoothStep } from "@/themes/types";

interface BoothHeaderProps {
	readonly step: BoothStep;
	readonly canEnterStudio: boolean;
	readonly onNavigate: (step: BoothStep) => void;
}

export const BoothHeader = memo(function BoothHeader({
	step,
	canEnterStudio,
	onNavigate,
}: BoothHeaderProps) {
	return (
		<header className="relative z-20 border-b border-border/70 bg-background/90 backdrop-blur-sm">
			<div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
				<button
					type="button"
					onClick={() => onNavigate("hero")}
					aria-label="Return to DOOMBOOTH home"
					className="booth-tactile shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					<BrandLogo size="sm" />
				</button>

				{step === "hero" ? (
					<span className="shrink-0 font-mono text-[11px] tracking-wider whitespace-nowrap text-muted-foreground">
						<span className="hidden sm:inline">EARTH-616 · </span>DEC 2026
					</span>
				) : (
					<nav
						aria-label="Booth steps"
						className="inline-flex shrink-0 items-center rounded-lg border border-border bg-surface p-0.5"
					>
						<button
							type="button"
							aria-current={step === "capture" ? "step" : undefined}
							onClick={() => onNavigate("capture")}
							className={cn(
								"booth-tactile rounded-md px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap sm:px-3 sm:text-xs",
								step === "capture"
									? "bg-primary/20 text-foreground"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							<span className="hidden sm:inline">1. </span>Capture
						</button>
						<button
							type="button"
							disabled={!canEnterStudio}
							aria-current={step === "studio" ? "step" : undefined}
							onClick={() => onNavigate("studio")}
							className={cn(
								"booth-tactile rounded-md px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40 sm:px-3 sm:text-xs",
								step === "studio"
									? "bg-primary/20 text-foreground"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							<span className="hidden sm:inline">2. </span>Studio
						</button>
					</nav>
				)}
			</div>
		</header>
	);
});
