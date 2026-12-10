import { ArrowLeftIcon, CheckIcon, RefreshCwIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ApertureSpinnerIcon, BoothShareIcon, ExportPrintIcon } from "@/components/icons";
import { ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { ExportRenderParams, ExportStatus } from "@/hooks/use-share";
import { exportBoothPngBlob } from "@/lib/renderer";
import { cn } from "@/lib/utils";
import type { LayoutPreset } from "@/themes/types";

interface ExportPreviewDialogProps {
	readonly open: boolean;
	readonly onOpenChange: (open: boolean) => void;
	readonly layout: LayoutPreset;
	readonly exportParams: ExportRenderParams;
	readonly shareStatus: ExportStatus;
	readonly isSharing: boolean;
	readonly onDownloadBlob: (blob: Blob) => void;
	readonly onShareBlob: (blob: Blob) => void;
}

interface RenderSnapshot {
	readonly params: ExportRenderParams;
	readonly blob: Blob | null;
	readonly url: string | null;
	readonly error: string | null;
}

function formatFileSize(bytes: number): string {
	if (bytes < 1024 * 1024) {
		return `${Math.max(1, Math.round(bytes / 1024))} KB`;
	}
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ExportPreviewDialog({
	open,
	onOpenChange,
	layout,
	exportParams,
	shareStatus,
	isSharing,
	onDownloadBlob,
	onShareBlob,
}: ExportPreviewDialogProps) {
	const [snapshot, setSnapshot] = useState<RenderSnapshot | null>(null);
	const [zoomed, setZoomed] = useState(false);
	const [retryAttempt, setRetryAttempt] = useState(0);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				setZoomed(false);
				setSnapshot(null);
			}
			onOpenChange(nextOpen);
		},
		[onOpenChange],
	);

	const handleRetryRender = useCallback(() => {
		setSnapshot(null);
		setRetryAttempt((prev) => prev + 1);
	}, []);

	useEffect(() => {
		if (!open) return;

		let cancelled = false;
		let createdUrl: string | null = null;
		const controller = new AbortController();

		void exportBoothPngBlob({
			...exportParams,
			signal: controller.signal,
		})
			.then((blob) => {
				if (cancelled) return;
				createdUrl = URL.createObjectURL(blob);
				setSnapshot({
					params: exportParams,
					blob,
					url: createdUrl,
					error: null,
				});
			})
			.catch((error: unknown) => {
				if (cancelled || (error instanceof DOMException && error.name === "AbortError")) return;
				setSnapshot({
					params: exportParams,
					blob: null,
					url: null,
					error: error instanceof Error ? error.message : "Unable to render final PNG preview.",
				});
			});

		return () => {
			cancelled = true;
			controller.abort();
			if (createdUrl) {
				URL.revokeObjectURL(createdUrl);
			}
		};
	}, [open, exportParams, retryAttempt]);

	const activeSnapshot = snapshot && snapshot.params === exportParams ? snapshot : null;
	const previewUrl = activeSnapshot?.url ?? null;
	const previewBlob = activeSnapshot?.blob ?? null;
	const renderError = activeSnapshot?.error ?? null;
	const isRendering = open && !activeSnapshot;

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="flex max-h-[92dvh] flex-col gap-0 overflow-hidden rounded-2xl border border-border/85 bg-card p-0 sm:max-w-2xl">
				<DialogHeader className="flex flex-col gap-1 border-b border-border/80 px-5 py-4 pr-12 text-left">
					<DialogTitle className="font-display text-xl font-bold tracking-wide text-foreground uppercase">
						Final Print Preview
					</DialogTitle>
					<DialogDescription className="font-mono text-xs text-muted-foreground">
						{layout.name.toUpperCase()} / {layout.width}×{layout.height} px
						{previewBlob ? ` · ${formatFileSize(previewBlob.size)} PNG` : ""}
					</DialogDescription>
				</DialogHeader>

				{/* Matte Obsidian Proof Inspection Well */}
				<div className="min-h-0 flex-1 bg-[#050807] p-4 sm:p-5">
					{renderError ? (
						<ErrorState
							variant="panel"
							caption="Glitch"
							title="Couldn't Prepare Your Photo"
							description="Something tripped up while getting your image ready. Give it another try."
							primaryAction={{
								label: "Try Again",
								onClick: handleRetryRender,
								icon: <RefreshCwIcon data-icon="inline-start" aria-hidden="true" />,
							}}
							className="min-h-64 rounded-xl border border-destructive/25"
						/>
					) : isRendering || !previewUrl ? (
						<div className="flex min-h-72 flex-col items-center justify-center gap-3 text-center">
							<ApertureSpinnerIcon
								aria-hidden="true"
								className="size-7 animate-spin text-accent-glow"
							/>
							<p className="font-mono text-xs text-accent-silver">
								Compositing full-resolution PNG ({layout.width}×{layout.height})...
							</p>
						</div>
					) : zoomed ? (
						<ScrollArea className="h-[54dvh] w-full rounded-xl border border-border/60 bg-[#070a09]">
							<div className="flex min-h-full min-w-full items-start justify-center p-4">
								<img
									src={previewUrl}
									alt={`Final flattened ${layout.name} photobooth export`}
									draggable={false}
									className="block h-auto w-auto max-w-none ring-1 ring-white/10 select-none"
								/>
							</div>
							<ScrollBar orientation="horizontal" />
						</ScrollArea>
					) : (
						<div className="flex h-[54dvh] w-full items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-[#070a09] p-4">
							<img
								src={previewUrl}
								alt={`Final flattened ${layout.name} photobooth export`}
								draggable={false}
								className="block max-h-full w-auto max-w-full object-contain ring-1 ring-white/10 select-none"
							/>
						</div>
					)}
				</div>

				<DialogFooter className="m-0 flex-col-reverse gap-2.5 rounded-none border-t border-border/80 bg-card px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
					{/* Left recessed well matching Studio's Retake | New Booth grammar */}
					<div className="inline-flex h-10 w-full items-center justify-center gap-1 rounded-xl border border-border/75 bg-background/80 p-1 sm:w-auto sm:justify-start">
						<button
							type="button"
							onClick={() => handleOpenChange(false)}
							className="booth-tactile inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-accent-silver hover:bg-surface-elevated/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-initial"
						>
							<ArrowLeftIcon aria-hidden="true" className="size-3.5" />
							<span>Back to Edit</span>
						</button>

						<span aria-hidden="true" className="h-4 w-px bg-border/80" />
						<button
							type="button"
							disabled={!previewUrl}
							aria-pressed={zoomed}
							onClick={() => setZoomed((prev) => !prev)}
							className={cn(
								"booth-tactile inline-grid h-8 flex-1 place-items-center rounded-lg border px-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial",
								zoomed
									? "border-white/15 bg-surface-elevated text-foreground"
									: "border-transparent text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground",
							)}
						>
							<span
								aria-hidden={!zoomed}
								className={cn(
									"col-start-1 row-start-1 inline-flex items-center gap-1.5",
									!zoomed && "invisible",
								)}
							>
								<ZoomOutIcon aria-hidden="true" className="size-3.5 text-accent-glow" />
								<span>Fit View</span>
							</span>
							<span
								aria-hidden={zoomed}
								className={cn(
									"col-start-1 row-start-1 inline-flex items-center gap-1.5",
									zoomed && "invisible",
								)}
							>
								<ZoomInIcon aria-hidden="true" className="size-3.5" />
								<span>Inspect 100%</span>
							</span>
						</button>
					</div>

					{/* Right primary export group */}
					<div className="grid w-full grid-cols-[auto_1fr] gap-2 sm:flex sm:w-auto sm:items-center">
						<Button
							type="button"
							variant="outline"
							disabled={!previewBlob || isSharing}
							onClick={() => {
								if (previewBlob) {
									onShareBlob(previewBlob);
								}
							}}
							className="booth-tactile h-10 px-4"
						>
							<span className="inline-grid place-items-center">
								<span
									aria-hidden={shareStatus !== "shared"}
									className={cn(
										"col-start-1 row-start-1 inline-flex items-center gap-2",
										shareStatus !== "shared" && "invisible",
									)}
								>
									<CheckIcon aria-hidden="true" className="size-4 text-accent-glow" />
									Shared
								</span>
								<span
									aria-hidden={shareStatus === "shared"}
									className={cn(
										"col-start-1 row-start-1 inline-flex items-center gap-2",
										shareStatus === "shared" && "invisible",
									)}
								>
									<BoothShareIcon aria-hidden="true" className="size-4" />
									Share
								</span>
							</span>
						</Button>

						<Button
							type="button"
							disabled={!previewBlob || isSharing}
							onClick={() => {
								if (previewBlob) {
									onDownloadBlob(previewBlob);
								}
							}}
							className="booth-tactile h-10 px-4 font-semibold"
						>
							<span className="inline-grid place-items-center">
								<span
									aria-hidden={shareStatus !== "saved"}
									className={cn(
										"col-start-1 row-start-1 inline-flex items-center gap-2",
										shareStatus !== "saved" && "invisible",
									)}
								>
									<CheckIcon aria-hidden="true" className="size-4" />
									Saved PNG
								</span>
								<span
									aria-hidden={shareStatus === "saved"}
									className={cn(
										"col-start-1 row-start-1 inline-flex items-center gap-2",
										shareStatus === "saved" && "invisible",
									)}
								>
									<ExportPrintIcon aria-hidden="true" className="size-4" />
									Download PNG
								</span>
							</span>
						</Button>
					</div>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
