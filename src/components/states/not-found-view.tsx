import { memo } from "react";
import { BoothCameraIcon } from "@/components/icons";
import {
	ComicCaption,
	ComicSplashShell,
	StateActionGroup,
} from "@/components/states/state-primitives";
import { resolveAssetUrl } from "@/lib/assets";

interface NotFoundViewProps {
	readonly onOpenCamera: () => void;
	readonly onReturnHome: () => void;
}

export const NotFoundView = memo(function NotFoundView({
	onOpenCamera,
	onReturnHome,
}: NotFoundViewProps) {
	return (
		<ComicSplashShell headingId="not-found-heading" tone="emerald">
			<ComicCaption tone="emerald">Wrong Universe</ComicCaption>

			{/* Giant comic splash 404 with incursion rift behind it */}
			<div aria-hidden="true" className="relative flex items-center justify-center select-none">
				<img
					src={resolveAssetUrl("/images/stickers/incursion-rift.webp")}
					alt=""
					crossOrigin="anonymous"
					draggable={false}
					width={240}
					height={240}
					className="pointer-events-none absolute top-1/2 left-1/2 size-48 -translate-x-1/2 -translate-y-1/2 opacity-55 sm:size-60"
				/>

				<p className="booth-comic-ink-shadow relative font-display text-[6.5rem] leading-[0.86] font-bold tracking-tight text-foreground italic tabular-nums sm:text-[9.5rem]">
					404
				</p>
			</div>

			<h1
				id="not-found-heading"
				className="mt-6 font-display text-3xl font-bold tracking-wide text-foreground uppercase sm:text-5xl"
			>
				<span className="sr-only">Error 404: </span>
				Lost in the Multiverse
			</h1>

			<p className="mt-3 max-w-md text-sm leading-relaxed text-accent-silver sm:text-base">
				Looks like that portal led nowhere. Jump straight into the photobooth and start snapping
				your shots.
			</p>

			<StateActionGroup
				size="page"
				primaryAction={{
					label: "Open Booth",
					onClick: onOpenCamera,
					icon: <BoothCameraIcon data-icon="inline-start" aria-hidden="true" />,
				}}
				secondaryAction={{
					label: "Back to Home",
					onClick: onReturnHome,
				}}
			/>
		</ComicSplashShell>
	);
});
