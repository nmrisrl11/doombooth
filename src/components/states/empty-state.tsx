import { memo, type ReactNode, useId } from "react";
import {
	ComicCaption,
	ComicSplashShell,
	type StateAction,
	StateActionGroup,
	type StateHeadingLevel,
	StatePanelShell,
} from "@/components/states/state-primitives";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
	readonly icon?: ReactNode;
	readonly caption?: string;
	readonly title: string;
	readonly description: string;
	readonly primaryAction?: StateAction;
	readonly secondaryAction?: StateAction;
	readonly variant?: "page" | "panel" | "inline";
	readonly headingLevel?: StateHeadingLevel;
	readonly headingId?: string;
	readonly className?: string;
}

export const EmptyState = memo(function EmptyState({
	icon,
	caption,
	title,
	description,
	primaryAction,
	secondaryAction,
	variant = "panel",
	headingLevel = "h2",
	headingId,
	className,
}: EmptyStateProps) {
	const fallbackHeadingId = useId();
	const resolvedHeadingId = headingId ?? fallbackHeadingId;
	const Heading = headingLevel;

	if (variant === "page") {
		return (
			<ComicSplashShell
				tone="emerald"
				headingId={resolvedHeadingId}
				clearNavbar={false}
				className={className}
			>
				{caption ? <ComicCaption tone="emerald">{caption}</ComicCaption> : null}

				{/* Fanned comic empty photo frames centerpiece (matches obsidian/silver/emerald palette) */}
				<div
					aria-hidden="true"
					className="relative mb-7 flex h-36 w-48 items-center justify-center select-none sm:h-40 sm:w-52"
				>
					<div className="absolute h-28 w-24 -translate-x-7 translate-y-1 -rotate-10 rounded-md border border-accent-silver/25 bg-[#0a100d] p-1.5 shadow-[5px_6px_0_#000] sm:h-32 sm:w-28">
						<div className="h-[78%] w-full rounded-[3px] border border-dashed border-accent-silver/20 bg-[#050807]" />
					</div>

					<div className="relative z-10 flex h-32 w-28 translate-x-3 rotate-4 flex-col justify-between rounded-md border border-primary/55 bg-[#0c1410] p-2 shadow-[6px_8px_0_#000] sm:h-36 sm:w-32">
						<div className="relative flex flex-1 items-center justify-center rounded-[3px] border border-dashed border-primary/40 bg-[#050807]">
							<span className="absolute top-1.5 left-1.5 size-2.5 border-t-2 border-l-2 border-accent-glow" />
							<span className="absolute top-1.5 right-1.5 size-2.5 border-t-2 border-r-2 border-accent-glow" />
							<span className="absolute bottom-1.5 left-1.5 size-2.5 border-b-2 border-l-2 border-accent-glow" />
							<span className="absolute right-1.5 bottom-1.5 size-2.5 border-r-2 border-b-2 border-accent-glow" />
							{icon ? <span className="text-accent-glow/85">{icon}</span> : null}
						</div>
						<div className="flex items-center justify-between pt-1.5 font-mono text-[8px] tracking-widest text-accent-silver/70 uppercase">
							<span>01</span>
							<span>DOOMBOOTH</span>
						</div>
					</div>
				</div>

				<Heading
					id={resolvedHeadingId}
					className="booth-comic-ink-shadow font-display text-4xl font-bold tracking-wide text-foreground uppercase italic sm:text-6xl"
				>
					{title}
				</Heading>

				<p className="mt-3 max-w-md text-sm leading-relaxed text-accent-silver sm:text-base">
					{description}
				</p>

				<StateActionGroup
					size="page"
					primaryAction={primaryAction}
					secondaryAction={secondaryAction}
				/>
			</ComicSplashShell>
		);
	}

	const isInline = variant === "inline";

	return (
		<StatePanelShell role="status" tone="emerald" variant={variant} className={className}>
			{icon ? (
				<div
					aria-hidden="true"
					className={cn(
						"flex items-center justify-center border border-white/12 bg-surface-elevated text-accent-glow",
						isInline ? "mb-3 size-10 rounded-xl" : "mb-4 size-12 rounded-2xl",
					)}
				>
					{icon}
				</div>
			) : null}

			<Heading
				id={resolvedHeadingId}
				className={cn(
					"font-display font-bold tracking-wide text-foreground uppercase",
					isInline ? "text-lg" : "text-2xl",
				)}
			>
				{title}
			</Heading>

			<p className={cn("mt-1.5 text-muted-foreground", isInline ? "text-xs" : "text-sm")}>
				{description}
			</p>

			<StateActionGroup
				size={variant}
				primaryAction={primaryAction}
				secondaryAction={secondaryAction}
			/>
		</StatePanelShell>
	);
});
