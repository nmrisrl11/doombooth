import { APP_CONFIG } from "@/config/app";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
	size?: "sm" | "md" | "lg";
	showWordmark?: boolean;
	showSublabel?: boolean;
	className?: string;
};

const iconSizes = {
	sm: "size-7",
	md: "size-9",
	lg: "size-12",
} as const;

const wordmarkSizes = {
	sm: "text-sm tracking-wide sm:text-base sm:tracking-wider",
	md: "text-lg tracking-wider",
	lg: "text-2xl tracking-wider",
} as const;

export function BrandLogo({
	size = "md",
	showWordmark = true,
	showSublabel = false,
	className,
}: BrandLogoProps) {
	return (
		<div className={cn("inline-flex items-center gap-2 select-none sm:gap-2.5", className)}>
			<img
				src="/favicon.svg"
				alt={showWordmark ? "" : APP_CONFIG.name}
				aria-hidden={showWordmark}
				className={cn("shrink-0 rounded-lg", iconSizes[size])}
			/>
			{showWordmark ? (
				<div className="flex flex-col leading-none">
					<span
						translate="no"
						className={cn("font-display font-extrabold text-foreground", wordmarkSizes[size])}
					>
						{APP_CONFIG.name}
					</span>
					{showSublabel ? (
						<span className="mt-0.5 font-mono text-[11px] tracking-wide text-muted-foreground">
							DEC 2026 · EARTH-616
						</span>
					) : null}
				</div>
			) : null}
		</div>
	);
}
