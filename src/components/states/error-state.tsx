import { AlertTriangleIcon } from "lucide-react";
import { memo, type ReactNode, useId } from "react";
import {
	ComicCaption,
	ComicSplashShell,
	type StateAction,
	StateActionGroup,
	type StateHeadingLevel,
	StatePanelShell,
} from "@/components/states/state-primitives";
import { resolveAssetUrl } from "@/lib/assets";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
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

export const ErrorState = memo(function ErrorState({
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
}: ErrorStateProps) {
	const fallbackHeadingId = useId();
	const resolvedHeadingId = headingId ?? fallbackHeadingId;
	const Heading = headingLevel;

	if (variant === "page") {
		return (
			<ComicSplashShell
				role="alert"
				tone="crimson"
				headingId={resolvedHeadingId}
				className={className}
			>
				{caption ? <ComicCaption tone="crimson">{caption}</ComicCaption> : null}

				<div
					aria-hidden="true"
					className="relative mb-5 flex items-center justify-center select-none"
				>
					<img
						src={resolveAssetUrl("/images/stickers/crimson-hex.webp")}
						alt=""
						crossOrigin="anonymous"
						draggable={false}
						width={176}
						height={176}
						className="pointer-events-none size-32 opacity-90 sm:size-40"
					/>
				</div>

				<Heading
					id={resolvedHeadingId}
					className="booth-comic-ink-shadow-crimson font-display text-4xl font-bold tracking-wide text-foreground uppercase italic sm:text-6xl"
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
		<StatePanelShell role="alert" tone="crimson" variant={variant} className={className}>
			{caption ? (
				<ComicCaption tone="crimson" compact>
					{caption}
				</ComicCaption>
			) : (
				<div
					aria-hidden="true"
					className={cn(
						"flex items-center justify-center border border-destructive/30 bg-surface-elevated text-destructive",
						isInline ? "mb-3 size-10 rounded-xl" : "mb-4 size-12 rounded-xl",
					)}
				>
					{icon ?? <AlertTriangleIcon className="size-5" />}
				</div>
			)}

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
