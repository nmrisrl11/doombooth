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
		<header className="relative z-20 border-b border-border/80 bg-background/85 backdrop-blur-sm">
			<div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
				<button
					type="button"
					onClick={() => onNavigate("hero")}
					aria-label="Return to DOOMBOOTH home"
					className="booth-tactile rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					<BrandLogo size="md" />
				</button>

				{step === "hero" ? (
					<span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-accent-glow">
						TIMELINE // EARTH-616
					</span>
				) : (
					<nav aria-label="Booth steps" className="flex items-center gap-1.5">
						<button
							type="button"
							aria-current={step === "capture" ? "step" : undefined}
							onClick={() => onNavigate("capture")}
							className={cn(
								"booth-tactile rounded-full border px-3 py-1 font-mono text-xs",
								step === "capture"
									? "border-primary/70 bg-primary/15 text-foreground"
									: "border-border bg-surface text-muted-foreground hover:text-foreground",
							)}
						>
							1. Capture
						</button>
						<span aria-hidden="true" className="font-mono text-xs text-muted-foreground">
							/
						</span>
						<button
							type="button"
							disabled={!canEnterStudio}
							aria-current={step === "studio" ? "step" : undefined}
							onClick={() => onNavigate("studio")}
							className={cn(
								"booth-tactile rounded-full border px-3 py-1 font-mono text-xs disabled:cursor-not-allowed disabled:opacity-45",
								step === "studio"
									? "border-primary/70 bg-primary/15 text-foreground"
									: "border-border bg-surface text-muted-foreground hover:text-foreground",
							)}
						>
							2. Studio
						</button>
					</nav>
				)}
			</div>
		</header>
	);
});
