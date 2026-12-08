import { ShieldCheckIcon } from "lucide-react";
import { memo } from "react";
import { APP_CONFIG } from "@/config/app";

export const BoothFooter = memo(function BoothFooter() {
	return (
		<footer className="booth-safe-bottom relative z-10 border-t border-border/80 bg-background/80 px-4 pt-4 text-center text-xs text-muted-foreground">
			<div className="mx-auto flex max-w-5xl flex-col items-center gap-1.5">
				<p className="inline-flex items-center gap-1.5 text-muted-foreground">
					<ShieldCheckIcon aria-hidden="true" className="size-3.5 shrink-0 text-accent-glow" />
					<span>{APP_CONFIG.privacyNote}</span>
				</p>
				<p className="text-muted-foreground">{APP_CONFIG.disclaimer}</p>
			</div>
		</footer>
	);
});
