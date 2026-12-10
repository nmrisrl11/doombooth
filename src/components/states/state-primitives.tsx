import { memo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface StateAction {
	readonly label: string;
	readonly onClick: () => void;
	readonly icon?: ReactNode;
	readonly disabled?: boolean;
}

export type StateTone = "emerald" | "crimson";
export type StateHeadingLevel = "h1" | "h2" | "h3";

interface ComicCaptionProps {
	readonly children: string;
	readonly tone?: StateTone;
	readonly compact?: boolean;
}

/**
 * Decorative comic-book narrative caption tag (hidden from screen readers so the
 * heading carries the canonical accessible name without redundant prefixes).
 */
export const ComicCaption = memo(function ComicCaption({
	children,
	tone = "emerald",
	compact = false,
}: ComicCaptionProps) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-block -skew-x-6 font-display font-bold uppercase",
				compact
					? "mb-3 border px-2.5 py-0.5 text-[10px] tracking-[0.2em] shadow-[2px_2px_0_#000]"
					: "mb-5 border-2 px-3.5 py-1 text-xs tracking-[0.22em] shadow-[3px_3px_0_#000]",
				tone === "crimson"
					? "border-destructive bg-[#160909] text-red-400"
					: "border-primary bg-[#0a130e] text-accent-glow",
			)}
		>
			{children}
		</span>
	);
});

interface StateActionGroupProps {
	readonly primaryAction?: StateAction;
	readonly secondaryAction?: StateAction;
	readonly size?: "page" | "panel" | "inline";
}

/**
 * Single-focus action hierarchy: prominent emerald primary CTA paired with an
 * optional quiet ghost secondary action that never competes for visual focus.
 */
export const StateActionGroup = memo(function StateActionGroup({
	primaryAction,
	secondaryAction,
	size = "panel",
}: StateActionGroupProps) {
	if (!primaryAction && !secondaryAction) return null;

	const isPage = size === "page";
	const isInline = size === "inline";

	return (
		<div
			className={cn(
				"flex flex-col items-center",
				isPage ? "mt-8 gap-3" : isInline ? "mt-4 gap-2" : "mt-5 gap-2",
			)}
		>
			{primaryAction ? (
				<Button
					type="button"
					size={isPage ? "lg" : isInline ? "sm" : "default"}
					disabled={primaryAction.disabled}
					onClick={primaryAction.onClick}
					className={cn(
						"booth-tactile rounded-full font-semibold",
						isPage
							? "h-12 px-8 text-base shadow-[0_0_28px_rgba(22,163,74,0.38)]"
							: "h-10 px-6 shadow-[0_0_20px_rgba(22,163,74,0.3)]",
					)}
				>
					{primaryAction.icon}
					<span>{primaryAction.label}</span>
				</Button>
			) : null}
			{secondaryAction ? (
				<Button
					type="button"
					variant="ghost"
					size="sm"
					disabled={secondaryAction.disabled}
					onClick={secondaryAction.onClick}
					className="booth-tactile min-h-9 rounded-full px-4 text-xs font-medium text-muted-foreground hover:bg-surface/60 hover:text-foreground"
				>
					{secondaryAction.icon}
					<span>{secondaryAction.label}</span>
				</Button>
			) : null}
		</div>
	);
});

interface ComicSplashShellProps {
	readonly tone?: StateTone;
	readonly role?: "alert" | "status";
	readonly headingId: string;
	readonly clearNavbar?: boolean;
	readonly className?: string;
	readonly children: ReactNode;
}

/**
 * Full-bleed comic-book splash backdrop shared by page-level 404, Error, and Empty states.
 */
export const ComicSplashShell = memo(function ComicSplashShell({
	tone = "emerald",
	role,
	headingId,
	clearNavbar = true,
	className,
	children,
}: ComicSplashShellProps) {
	const isCrimson = tone === "crimson";

	return (
		<section
			role={role}
			aria-labelledby={headingId}
			className={cn(
				"relative z-10 flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 text-center sm:px-6",
				clearNavbar ? "pt-24 pb-14 sm:pt-28 sm:pb-20" : "py-14 sm:py-20",
				className,
			)}
		>
			<div
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-0",
					isCrimson ? "booth-comic-speedlines-crimson" : "booth-comic-speedlines",
				)}
			/>
			<div
				aria-hidden="true"
				className="booth-comic-halftone pointer-events-none absolute inset-0 opacity-65"
			/>
			<div
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-0 bg-radial to-background",
					isCrimson ? "from-destructive/15 via-background/45" : "from-primary/14 via-background/40",
				)}
			/>

			<div className="relative z-10 flex max-w-lg flex-col items-center">{children}</div>
		</section>
	);
});

interface StatePanelShellProps {
	readonly tone?: StateTone;
	readonly variant: "panel" | "inline";
	readonly role?: "alert" | "status";
	readonly className?: string;
	readonly children: ReactNode;
}

/**
 * Compact darkroom container shared by panel- and inline-level Empty and Error states.
 */
export const StatePanelShell = memo(function StatePanelShell({
	tone = "emerald",
	variant,
	role,
	className,
	children,
}: StatePanelShellProps) {
	const isInline = variant === "inline";
	const isCrimson = tone === "crimson";

	return (
		<div
			role={role}
			className={cn(
				"relative flex w-full flex-col items-center justify-center overflow-hidden text-center",
				isCrimson
					? isInline
						? "rounded-xl border border-destructive/25 bg-[#090d0b] px-4 py-6"
						: "min-h-64 flex-1 bg-[#090d0b] p-6 sm:p-8"
					: isInline
						? "rounded-xl border border-border/75 bg-background/70 px-4 py-8"
						: "min-h-72 flex-1 rounded-xl border border-border/60 bg-[#050807] p-6 sm:p-8",
				className,
			)}
		>
			<div
				aria-hidden="true"
				className="booth-comic-halftone pointer-events-none absolute inset-0 opacity-45"
			/>
			{isCrimson ? (
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 bg-radial from-destructive/10 via-transparent to-transparent"
				/>
			) : null}

			<div
				className={cn(
					"relative z-10 flex flex-col items-center",
					isInline ? "max-w-xs" : "max-w-sm",
				)}
			>
				{children}
			</div>
		</div>
	);
});
