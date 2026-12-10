import { MinusIcon, PlusIcon, RotateCcwIcon, RotateCwIcon } from "lucide-react";
import { memo, type ReactNode, useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { svgToDataUrl } from "@/lib/svg-loader";
import { cn } from "@/lib/utils";
import { PHOTO_TRANSFORM_BOUNDS } from "@/store/booth-store";
import type { PhotoTransform, SuitBadgeMode, SuitTemplateDefinition } from "@/themes/types";

const SUIT_BADGE_OPTIONS: readonly { readonly id: SuitBadgeMode; readonly label: string }[] = [
	{ id: "title", label: "Title" },
	{ id: "emblem", label: "Emblem" },
	{ id: "none", label: "Off" },
];

interface TransformControlRowProps {
	readonly id: string;
	readonly label: string;
	readonly displayValue: string;
	readonly value: number;
	readonly min: number;
	readonly max: number;
	readonly step: number;
	readonly decrementLabel: string;
	readonly incrementLabel: string;
	readonly decrementIcon: ReactNode;
	readonly incrementIcon: ReactNode;
	readonly onDecrement: () => void;
	readonly onIncrement: () => void;
	readonly onSliderChange: (nextValue: number) => void;
}

const TransformControlRow = memo(function TransformControlRow({
	id,
	label,
	displayValue,
	value,
	min,
	max,
	step,
	decrementLabel,
	incrementLabel,
	decrementIcon,
	incrementIcon,
	onDecrement,
	onIncrement,
	onSliderChange,
}: TransformControlRowProps) {
	return (
		<div className="flex flex-col gap-2.5">
			<div className="flex items-center justify-between text-xs">
				<Label htmlFor={id} className="text-xs font-medium text-foreground">
					{label}
				</Label>
				<span className="font-mono text-accent-silver">{displayValue}</span>
			</div>
			<div className="flex items-center gap-2.5">
				<Button
					size="icon-sm"
					variant="outline"
					aria-label={decrementLabel}
					onClick={onDecrement}
					className="booth-tactile size-8 shrink-0 rounded-lg"
				>
					{decrementIcon}
				</Button>
				<Slider
					id={id}
					min={min}
					max={max}
					step={step}
					aria-label={label}
					value={[value]}
					onValueChange={(values) => {
						const next = values[0];
						if (next !== undefined) {
							onSliderChange(next);
						}
					}}
				/>
				<Button
					size="icon-sm"
					variant="outline"
					aria-label={incrementLabel}
					onClick={onIncrement}
					className="booth-tactile size-8 shrink-0 rounded-lg"
				>
					{incrementIcon}
				</Button>
			</div>
		</div>
	);
});

interface SuitUpInspectorProps {
	readonly suitTemplate?: SuitTemplateDefinition;
	readonly suitTemplates?: readonly SuitTemplateDefinition[];
	readonly suitBadge: SuitBadgeMode;
	readonly onSelectSuit?: (suitId: string) => void;
	readonly onSelectSuitBadge: (badge: SuitBadgeMode) => void;
	readonly photoTransform: PhotoTransform;
	readonly onUpdateTransform: (patch: Partial<PhotoTransform>) => void;
	readonly onResetTransform: () => void;
	readonly footer?: ReactNode;
}

export const SuitUpInspector = memo(function SuitUpInspector({
	suitTemplate,
	suitTemplates,
	suitBadge,
	onSelectSuit,
	onSelectSuitBadge,
	photoTransform,
	onUpdateTransform,
	onResetTransform,
	footer,
}: SuitUpInspectorProps) {
	// Coalesce high-frequency slider scrubbing to 1 store/canvas update per animation frame.
	const pendingPatchRef = useRef<Partial<PhotoTransform> | null>(null);
	const rafIdRef = useRef<number | null>(null);

	const scheduleTransform = useCallback(
		(patch: Partial<PhotoTransform>) => {
			pendingPatchRef.current = { ...pendingPatchRef.current, ...patch };
			if (rafIdRef.current === null) {
				rafIdRef.current = requestAnimationFrame(() => {
					rafIdRef.current = null;
					const next = pendingPatchRef.current;
					pendingPatchRef.current = null;
					if (next) {
						onUpdateTransform(next);
					}
				});
			}
		},
		[onUpdateTransform],
	);

	useEffect(() => {
		return () => {
			if (rafIdRef.current !== null) {
				cancelAnimationFrame(rafIdRef.current);
				rafIdRef.current = null;
			}
		};
	}, []);

	const hasAdjustments =
		photoTransform.offsetX !== 0 ||
		photoTransform.offsetY !== 0 ||
		photoTransform.scale !== 1 ||
		photoTransform.rotation !== 0;

	const handleZoomOut = useCallback(() => {
		onUpdateTransform({ scale: Number((photoTransform.scale - 0.1).toFixed(2)) });
	}, [onUpdateTransform, photoTransform.scale]);

	const handleZoomIn = useCallback(() => {
		onUpdateTransform({ scale: Number((photoTransform.scale + 0.1).toFixed(2)) });
	}, [onUpdateTransform, photoTransform.scale]);

	const handleZoomSlider = useCallback(
		(nextScale: number) => {
			scheduleTransform({ scale: nextScale });
		},
		[scheduleTransform],
	);

	const handleTiltLeft = useCallback(() => {
		onUpdateTransform({ rotation: photoTransform.rotation - 3 });
	}, [onUpdateTransform, photoTransform.rotation]);

	const handleTiltRight = useCallback(() => {
		onUpdateTransform({ rotation: photoTransform.rotation + 3 });
	}, [onUpdateTransform, photoTransform.rotation]);

	const handleTiltSlider = useCallback(
		(nextRotation: number) => {
			scheduleTransform({ rotation: nextRotation });
		},
		[scheduleTransform],
	);

	return (
		<Card className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card/85 p-0 ring-0">
			<div className="flex flex-col gap-1 border-b border-border/80 px-5 py-4">
				<span className="font-mono text-[10px] tracking-widest text-accent-glow uppercase">
					Suit Up Mode
				</span>
				<h2 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
					{suitTemplate?.name ?? "Suit Up"}
				</h2>
				<p className="text-xs leading-relaxed text-muted-foreground">
					{suitTemplate?.description ??
						"Align your face inside the hood and export at full 4:5 resolution."}
				</p>
			</div>

			<div className="flex flex-1 flex-col gap-5 p-5">
				{suitTemplates && suitTemplates.length > 1 && onSelectSuit ? (
					<div className="flex flex-col gap-2.5">
						<div className="flex items-center justify-between text-xs">
							<span className="font-medium text-foreground">Suit Variant</span>
							<span className="font-mono text-[11px] text-muted-foreground">
								{suitTemplates.length} suits
							</span>
						</div>
						<ScrollArea className="max-h-58 pr-2.5">
							<div className="grid grid-cols-2 gap-2.5 pb-0.5">
								{suitTemplates.map((template) => {
									const isSelected = template.id === suitTemplate?.id;
									const thumbSrc = template.imageSrc ?? svgToDataUrl(template.svg);
									return (
										<button
											key={template.id}
											type="button"
											aria-pressed={isSelected}
											onClick={() => onSelectSuit(template.id)}
											className={cn(
												"booth-tactile flex flex-col gap-1.5 rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
												isSelected
													? "border-white/15 bg-surface-elevated text-foreground"
													: "border-border/70 bg-background/50 text-muted-foreground hover:border-border hover:text-foreground",
											)}
										>
											<div className="relative aspect-16/10 w-full overflow-hidden rounded-lg bg-background">
												<img
													src={thumbSrc}
													alt=""
													aria-hidden="true"
													crossOrigin="anonymous"
													draggable={false}
													width={160}
													height={100}
													className="pointer-events-none h-full w-full object-cover object-top select-none"
												/>
											</div>
											<div className="flex items-center gap-1.5 px-1 py-0.5">
												<span
													aria-hidden="true"
													className={cn(
														"size-1.5 shrink-0 rounded-full transition-colors",
														isSelected ? "bg-accent-glow" : "bg-border",
													)}
												/>
												<span className="truncate text-[11px] font-medium">{template.name}</span>
											</div>
										</button>
									);
								})}
							</div>
						</ScrollArea>
					</div>
				) : null}

				<TransformControlRow
					id="suit-face-zoom"
					label="Face Zoom"
					displayValue={`${Math.round(photoTransform.scale * 100)}%`}
					value={photoTransform.scale}
					min={PHOTO_TRANSFORM_BOUNDS.minScale}
					max={PHOTO_TRANSFORM_BOUNDS.maxScale}
					step={0.05}
					decrementLabel="Zoom out face"
					incrementLabel="Zoom in face"
					decrementIcon={<MinusIcon aria-hidden="true" className="size-3.5" />}
					incrementIcon={<PlusIcon aria-hidden="true" className="size-3.5" />}
					onDecrement={handleZoomOut}
					onIncrement={handleZoomIn}
					onSliderChange={handleZoomSlider}
				/>

				<TransformControlRow
					id="suit-head-tilt"
					label="Head Tilt"
					displayValue={
						photoTransform.rotation > 0
							? `+${photoTransform.rotation}°`
							: `${photoTransform.rotation}°`
					}
					value={photoTransform.rotation}
					min={PHOTO_TRANSFORM_BOUNDS.minRotation}
					max={PHOTO_TRANSFORM_BOUNDS.maxRotation}
					step={1}
					decrementLabel="Tilt face left"
					incrementLabel="Tilt face right"
					decrementIcon={<RotateCcwIcon aria-hidden="true" className="size-3.5" />}
					incrementIcon={<RotateCwIcon aria-hidden="true" className="size-3.5" />}
					onDecrement={handleTiltLeft}
					onIncrement={handleTiltRight}
					onSliderChange={handleTiltSlider}
				/>

				<Button
					size="sm"
					variant="outline"
					disabled={!hasAdjustments}
					onClick={onResetTransform}
					className="booth-tactile h-9 w-full rounded-lg text-xs"
				>
					<RotateCcwIcon data-icon="inline-start" aria-hidden="true" />
					Reset Face Fit
				</Button>

				<Separator />

				<div className="flex flex-col gap-2">
					<div className="flex items-center justify-between gap-2">
						<span className="text-xs font-medium text-accent-silver">Poster Badge</span>
						<span className="font-mono text-[11px] text-muted-foreground">Above watermark</span>
					</div>
					<div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Suit Up poster badge">
						{SUIT_BADGE_OPTIONS.map((option) => {
							const isSelected = suitBadge === option.id;
							return (
								<button
									key={option.id}
									type="button"
									aria-pressed={isSelected}
									onClick={() => onSelectSuitBadge(option.id)}
									className={cn(
										"booth-tactile h-8 rounded-lg border px-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
										isSelected
											? "border-white/15 bg-surface-elevated text-accent-glow"
											: "border-border/75 bg-background/60 text-muted-foreground hover:border-white/15 hover:text-foreground",
									)}
								>
									{option.label}
								</button>
							);
						})}
					</div>
				</div>
			</div>

			{footer ? (
				<>
					<Separator />
					<CardFooter className="bg-transparent px-4 py-3.5">{footer}</CardFooter>
				</>
			) : null}
		</Card>
	);
});
