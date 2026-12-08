import { ShieldCheckIcon } from "lucide-react";
import { memo } from "react";
import { APP_CONFIG } from "@/config/app";

export const BoothFooter = memo(function BoothFooter() {
	return (
		<footer className="booth-safe-bottom relative z-10 border-t border-border/60 bg-background/85 px-4 pt-3.5 text-center text-xs text-muted-foreground">
			<div className="mx-auto flex max-w-4xl flex-col items-center gap-1">
				<p className="leading-relaxed text-muted-foreground">
					<ShieldCheckIcon
						aria-hidden="true"
						className="mr-1.5 inline size-3.5 align-[-2px] text-accent-glow"
					/>
					{APP_CONFIG.privacyNote}
				</p>
				<p className="leading-relaxed text-muted-foreground">{APP_CONFIG.disclaimer}</p>
			</div>
		</footer>
	);
});
