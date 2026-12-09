import { memo } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface ViewFallbackProps {
	readonly variant: "capture" | "studio";
}

function SkeletonBlock({ className }: { readonly className: string }) {
	return (
		<div
			aria-hidden="true"
			className={`rounded-lg bg-surface-elevated/65 motion-safe:animate-pulse ${className}`}
		/>
	);
}

export const ViewFallback = memo(function ViewFallback({ variant }: ViewFallbackProps) {
	if (variant === "studio") {
		return (
			<section
				role="status"
				aria-busy="true"
				aria-label="Loading studio"
				className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-5 sm:px-6 lg:py-6"
			>
				<span className="sr-only">Loading studio...</span>

				<div className="grid flex-1 gap-6 lg:grid-cols-12 lg:items-stretch">
					{/* Left: Studio Proof Stage Skeleton */}
					<Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-2 ring-0 lg:col-span-7">
						<div className="flex items-center justify-between gap-2 px-0.5 pb-2">
							<SkeletonBlock className="h-10 w-44 rounded-xl" />
							<SkeletonBlock className="h-4 w-36" />
						</div>

						<div className="relative flex min-h-88 flex-1 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-[#050807] px-4 py-6">
							<SkeletonBlock className="h-72 w-44 rounded-md sm:h-88 sm:w-52" />
						</div>

						<div className="flex h-10 items-center justify-between gap-2 px-1.5 pt-2">
							<SkeletonBlock className="h-3.5 w-48" />
							<SkeletonBlock className="h-3.5 w-24" />
						</div>
					</Card>

					{/* Right: Studio Tool Dock Skeleton */}
					<Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-2 ring-0 lg:col-span-5">
						<div className="grid grid-cols-4 gap-1 rounded-xl border border-border/75 bg-background/80 p-1">
							<SkeletonBlock className="h-8 rounded-md" />
							<SkeletonBlock className="h-8 rounded-md" />
							<SkeletonBlock className="h-8 rounded-md" />
							<SkeletonBlock className="h-8 rounded-md" />
						</div>

						<div className="grid flex-1 grid-cols-2 gap-2.5 px-1 py-4">
							<SkeletonBlock className="h-28 rounded-xl" />
							<SkeletonBlock className="h-28 rounded-xl" />
							<SkeletonBlock className="h-28 rounded-xl" />
							<SkeletonBlock className="h-28 rounded-xl" />
							<SkeletonBlock className="h-28 rounded-xl" />
							<SkeletonBlock className="h-28 rounded-xl" />
						</div>

						<Separator />

						<div className="grid grid-cols-[auto_1fr] gap-2.5 px-1 pt-3 pb-1">
							<SkeletonBlock className="h-11 w-24 rounded-lg" />
							<SkeletonBlock className="h-11 w-full rounded-lg" />
						</div>
					</Card>
				</div>
			</section>
		);
	}

	return (
		<section
			role="status"
			aria-busy="true"
			aria-label="Initializing booth"
			className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8"
		>
			<span className="sr-only">Initializing booth...</span>

			{/* Top Format Bar Skeleton */}
			<div className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/85 p-1.5">
				<div className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto">
					<SkeletonBlock className="h-12 w-full rounded-xl sm:w-26" />
					<SkeletonBlock className="h-12 w-full rounded-xl sm:w-24" />
					<SkeletonBlock className="h-12 w-full rounded-xl sm:w-24" />
					<SkeletonBlock className="h-12 w-full rounded-xl sm:w-24" />
				</div>
				<SkeletonBlock className="mr-3 hidden h-4 w-40 lg:block" />
			</div>

			{/* Main 2-Column Capture Skeleton */}
			<div className="grid flex-1 gap-6 lg:grid-cols-12 lg:items-stretch">
				{/* Left: Camera / Upload Stage Skeleton */}
				<Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-2 ring-0 lg:col-span-7">
					<div className="flex items-center justify-between gap-2 px-0.5 pb-2">
						<SkeletonBlock className="h-10 w-56 rounded-xl" />
						<SkeletonBlock className="h-4 w-24" />
					</div>

					<div className="relative flex min-h-72 flex-1 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-[#050807] sm:min-h-88">
						<div className="flex flex-col items-center gap-3">
							<div className="flex size-12 items-center justify-center rounded-full border-2 border-accent-silver/30 p-1.5">
								<span className="size-full rounded-full bg-primary/45 motion-safe:animate-pulse" />
							</div>
							<span className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
								Initializing booth
							</span>
						</div>
					</div>

					<div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-0.5 pt-2.5 pb-1">
						<SkeletonBlock className="h-10 w-32 rounded-xl" />
						<div className="flex h-15 items-center justify-center">
							<SkeletonBlock className="size-15 rounded-full" />
						</div>
						<SkeletonBlock className="h-10 w-32 justify-self-end rounded-xl" />
					</div>
				</Card>

				{/* Right: Film Roll Card Skeleton */}
				<Card className="flex h-full flex-col gap-0 rounded-2xl border border-border/80 bg-card/85 p-0 ring-0 lg:col-span-5">
					<div className="flex flex-col gap-2 px-5 pt-5 pb-3">
						<div className="flex items-center justify-between gap-2">
							<SkeletonBlock className="h-6 w-28" />
							<SkeletonBlock className="h-5 w-20 rounded-full" />
						</div>
						<SkeletonBlock className="h-3.5 w-60" />
					</div>

					<div className="grid flex-1 grid-cols-2 gap-3 px-5 pb-5">
						<SkeletonBlock className="aspect-4/3 w-full rounded-xl" />
						<SkeletonBlock className="aspect-4/3 w-full rounded-xl" />
						<SkeletonBlock className="aspect-4/3 w-full rounded-xl" />
						<SkeletonBlock className="aspect-4/3 w-full rounded-xl" />
					</div>

					<Separator />

					<div className="px-5 py-4">
						<SkeletonBlock className="h-11 w-full rounded-lg" />
					</div>
				</Card>
			</div>
		</section>
	);
});
