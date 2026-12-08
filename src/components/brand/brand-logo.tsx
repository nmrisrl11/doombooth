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
	sm: "text-base",
	md: "text-lg",
	lg: "text-2xl",
} as const;

export function BrandLogo({
	size = "md",
	showWordmark = true,
	showSublabel = false,
	className,
}: BrandLogoProps) {
	return (
		<div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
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
						className={cn(
							"font-display font-extrabold tracking-wider text-foreground",
							wordmarkSizes[size],
						)}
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
