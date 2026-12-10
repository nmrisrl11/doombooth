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
	md: "size-8",
	lg: "size-11",
} as const;

const iconPixelSizes = {
	sm: 28,
	md: 32,
	lg: 44,
} as const;

const wordmarkSizes = {
	sm: "text-lg tracking-[0.12em]",
	md: "text-xl tracking-[0.14em]",
	lg: "text-3xl tracking-[0.14em]",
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
				src="/icons/icon-192.png"
				alt={showWordmark ? "" : APP_CONFIG.name}
				aria-hidden={showWordmark}
				decoding="async"
				width={iconPixelSizes[size]}
				height={iconPixelSizes[size]}
				className={cn("shrink-0", iconSizes[size])}
			/>
			{showWordmark ? (
				<div className="flex flex-col leading-none">
					<span
						translate="no"
						className={cn("font-display font-bold text-foreground uppercase", wordmarkSizes[size])}
					>
						{APP_CONFIG.name}
					</span>
					{showSublabel ? (
						<span className="mt-0.5 font-mono text-[10px] tracking-widest text-muted-foreground">
							DEC 2026 · EARTH-616
						</span>
					) : null}
				</div>
			) : null}
		</div>
	);
}
