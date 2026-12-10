import { RotateCcwIcon } from "lucide-react";
import { memo, useCallback, useMemo, useRef, useState } from "react";
import { BoothCameraIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { clamp } from "@/lib/layouts";
import { svgToDataUrl } from "@/lib/svg-loader";
import { cn } from "@/lib/utils";
import { DOOMSDAY_THEME } from "@/themes/doomsday";
import type { StickerDefinition } from "@/themes/types";

interface StickersPlaygroundSectionProps {
	readonly onOpenCamera: () => void;
}

interface PlaygroundSeed {
	readonly stickerId: string;
	/** Normalized center X (0..1) inside the playground box. */
	readonly x: number;
	/** Normalized center Y (0..1) inside the playground box. */
	readonly y: number;
	/** Initial rotation in degrees. */
	readonly rotation: number;
	/** Responsive width class for the sticker node. */
	readonly sizeClass: string;
}

interface PlaygroundItemState {
	readonly stickerId: string;
	readonly x: number;
	readonly y: number;
	readonly rotation: number;
	readonly zIndex: number;
	readonly sizeClass: string;
}

interface DragSession {
	readonly pointerId: number;
	readonly startClientX: number;
	readonly startClientY: number;
	readonly startX: number;
	readonly startY: number;
	readonly stageWidth: number;
	readonly stageHeight: number;
	readonly minX: number;
	readonly maxX: number;
	readonly minY: number;
	readonly maxY: number;
	latestX: number;
	latestY: number;
}

const PLAYGROUND_SEEDS: readonly PlaygroundSeed[] = [
	// Left flank
	{
		stickerId: "monarch-mask",
		x: 0.14,
		y: 0.24,
		rotation: -8,
		sizeClass: "w-16 sm:w-22 lg:w-24",
	},
	{
		stickerId: "emerald-hood",
		x: 0.25,
		y: 0.56,
		rotation: -4,
		sizeClass: "w-18 sm:w-24 lg:w-28",
	},
	{
		stickerId: "time-amulet",
		x: 0.14,
		y: 0.8,
		rotation: 7,
		sizeClass: "w-18 sm:w-24 lg:w-26",
	},
	{
		stickerId: "comic-doom",
		x: 0.27,
		y: 0.15,
		rotation: -6,
		sizeClass: "w-18 sm:w-26 lg:w-30",
	},
	// Right flank
	{
		stickerId: "star-shield",
		x: 0.86,
		y: 0.24,
		rotation: 8,
		sizeClass: "w-15 sm:w-22 lg:w-24",
	},
	{
		stickerId: "storm-hammer",
		x: 0.78,
		y: 0.54,
		rotation: 12,
		sizeClass: "w-13 sm:w-18 lg:w-20",
	},
	{
		stickerId: "kinetic-ace",
		x: 0.86,
		y: 0.8,
		rotation: -9,
		sizeClass: "w-14 sm:w-20 lg:w-22",
	},
	{
		stickerId: "ten-rings-relic",
		x: 0.73,
		y: 0.15,
		rotation: 5,
		sizeClass: "w-16 sm:w-22 lg:w-25",
	},
];

const EDGE_PADDING_PX = 14;

function createInitialItems(): PlaygroundItemState[] {
	return PLAYGROUND_SEEDS.map((seed, index) => ({
		stickerId: seed.stickerId,
		x: seed.x,
		y: seed.y,
		rotation: seed.rotation,
		zIndex: index + 10,
		sizeClass: seed.sizeClass,
	}));
}

interface DraggableStickerProps {
	readonly item: PlaygroundItemState;
	readonly definition: StickerDefinition;
	readonly src: string;
	readonly stageRef: React.RefObject<HTMLDivElement | null>;
	readonly isResetting: boolean;
	readonly onBringToFront: (stickerId: string) => void;
	readonly onCommitPosition: (stickerId: string, x: number, y: number) => void;
}

const DraggableSticker = memo(function DraggableSticker({
	item,
	definition,
	src,
	stageRef,
	isResetting,
	onBringToFront,
	onCommitPosition,
}: DraggableStickerProps) {
	const nodeRef = useRef<HTMLButtonElement | null>(null);
	const dragRef = useRef<DragSession | null>(null);
	const [isDragging, setIsDragging] = useState(false);

	const computeBounds = useCallback(() => {
		const stageEl = stageRef.current;
		const nodeEl = nodeRef.current;
		if (!stageEl || !nodeEl) {
			return { stageWidth: 1, stageHeight: 1, minX: 0.08, maxX: 0.92, minY: 0.1, maxY: 0.9 };
		}
		const stageRect = stageEl.getBoundingClientRect();
		const nodeRect = nodeEl.getBoundingClientRect();
		const stageWidth = Math.max(1, stageRect.width);
		const stageHeight = Math.max(1, stageRect.height);
		const halfW = nodeRect.width / 2 + EDGE_PADDING_PX;
		const halfH = nodeRect.height / 2 + EDGE_PADDING_PX;
		const minX = clamp(halfW / stageWidth, 0.04, 0.45);
		const maxX = 1 - minX;
		const minY = clamp(halfH / stageHeight, 0.06, 0.45);
		const maxY = 1 - minY;
		return { stageWidth, stageHeight, minX, maxX, minY, maxY };
	}, [stageRef]);

	const handlePointerDown = useCallback(
		(event: React.PointerEvent<HTMLButtonElement>) => {
			if (event.button !== 0 && event.pointerType === "mouse") return;
			event.stopPropagation();

			const bounds = computeBounds();
			event.currentTarget.setPointerCapture(event.pointerId);
			onBringToFront(item.stickerId);
			setIsDragging(true);

			dragRef.current = {
				pointerId: event.pointerId,
				startClientX: event.clientX,
				startClientY: event.clientY,
				startX: item.x,
				startY: item.y,
				stageWidth: bounds.stageWidth,
				stageHeight: bounds.stageHeight,
				minX: bounds.minX,
				maxX: bounds.maxX,
				minY: bounds.minY,
				maxY: bounds.maxY,
				latestX: item.x,
				latestY: item.y,
			};
		},
		[computeBounds, item.stickerId, item.x, item.y, onBringToFront],
	);

	const handlePointerMove = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
		const session = dragRef.current;
		const node = nodeRef.current;
		if (!session || session.pointerId !== event.pointerId || !node) return;

		// 1:1 direct-DOM tracking (zero React re-renders during drag)
		const dx = (event.clientX - session.startClientX) / session.stageWidth;
		const dy = (event.clientY - session.startClientY) / session.stageHeight;
		const nextX = clamp(session.startX + dx, session.minX, session.maxX);
		const nextY = clamp(session.startY + dy, session.minY, session.maxY);

		session.latestX = nextX;
		session.latestY = nextY;
		node.style.left = `${nextX * 100}%`;
		node.style.top = `${nextY * 100}%`;
	}, []);

	const handlePointerEnd = useCallback(
		(event: React.PointerEvent<HTMLButtonElement>) => {
			const session = dragRef.current;
			if (!session || session.pointerId !== event.pointerId) return;
			dragRef.current = null;
			setIsDragging(false);

			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}
			onCommitPosition(item.stickerId, session.latestX, session.latestY);
		},
		[item.stickerId, onCommitPosition],
	);

	const handleKeyDown = useCallback(
		(event: React.KeyboardEvent<HTMLButtonElement>) => {
			const step = event.shiftKey ? 0.06 : 0.025;
			const bounds = computeBounds();
			let nextX = item.x;
			let nextY = item.y;

			switch (event.key) {
				case "ArrowLeft":
					nextX = clamp(item.x - step, bounds.minX, bounds.maxX);
					break;
				case "ArrowRight":
					nextX = clamp(item.x + step, bounds.minX, bounds.maxX);
					break;
				case "ArrowUp":
					nextY = clamp(item.y - step, bounds.minY, bounds.maxY);
					break;
				case "ArrowDown":
					nextY = clamp(item.y + step, bounds.minY, bounds.maxY);
					break;
				default:
					return;
			}

			event.preventDefault();
			onBringToFront(item.stickerId);
			onCommitPosition(item.stickerId, nextX, nextY);
		},
		[computeBounds, item.stickerId, item.x, item.y, onBringToFront, onCommitPosition],
	);

	return (
		<button
			ref={nodeRef}
			type="button"
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={handlePointerEnd}
			onPointerCancel={handlePointerEnd}
			onKeyDown={handleKeyDown}
			aria-label={`${definition.name} sticker. Drag to move around the canvas or use arrow keys to nudge.`}
			style={{
				left: `${item.x * 100}%`,
				top: `${item.y * 100}%`,
				zIndex: item.zIndex,
				touchAction: "none",
				transform: `translate(-50%, -50%) rotate(${isDragging ? 0 : item.rotation}deg) scale(${isDragging ? 1.08 : 1})`,
			}}
			className={cn(
				"group absolute cursor-grab rounded-xl p-1 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing",
				item.sizeClass,
				isDragging
					? "transition-none"
					: isResetting
						? "transition-[left,top,transform] duration-300 ease-out"
						: "transition-transform duration-150 ease-out hover:scale-105",
			)}
		>
			<img
				src={src}
				alt=""
				aria-hidden="true"
				crossOrigin="anonymous"
				draggable={false}
				loading="lazy"
				decoding="async"
				width={160}
				height={Math.max(1, Math.round(160 / definition.aspectRatio))}
				style={{ aspectRatio: String(definition.aspectRatio) }}
				className={cn(
					"pointer-events-none h-auto w-full object-contain select-none",
					isDragging
						? "drop-shadow-[0_20px_28px_rgba(0,0,0,0.9)]"
						: "drop-shadow-[0_10px_18px_rgba(0,0,0,0.78)]",
				)}
			/>
		</button>
	);
});

export const StickersPlaygroundSection = memo(function StickersPlaygroundSection({
	onOpenCamera,
}: StickersPlaygroundSectionProps) {
	const stageRef = useRef<HTMLDivElement | null>(null);
	const topZRef = useRef(PLAYGROUND_SEEDS.length + 12);
	const [items, setItems] = useState<PlaygroundItemState[]>(createInitialItems);
	const [hasMoved, setHasMoved] = useState(false);
	const [isResetting, setIsResetting] = useState(false);

	const stickerLookup = useMemo(() => {
		const map = new Map<string, { def: StickerDefinition; src: string }>();
		for (const def of DOOMSDAY_THEME.stickers) {
			map.set(def.id, { def, src: def.imageSrc ?? svgToDataUrl(def.svg) });
		}
		return map;
	}, []);

	const categoryCounts = useMemo(() => {
		let relics = 0;
		let arcane = 0;
		let stamps = 0;
		for (const s of DOOMSDAY_THEME.stickers) {
			if (s.category === "masks") relics++;
			else if (s.category === "arcane") arcane++;
			else stamps++;
		}
		return { relics, arcane, stamps };
	}, []);

	const handleBringToFront = useCallback((stickerId: string) => {
		const nextZ = ++topZRef.current;
		setItems((prev) =>
			prev.map((item) => (item.stickerId === stickerId ? { ...item, zIndex: nextZ } : item)),
		);
	}, []);

	const handleCommitPosition = useCallback((stickerId: string, x: number, y: number) => {
		setIsResetting(false);
		setHasMoved(true);
		setItems((prev) =>
			prev.map((item) => (item.stickerId === stickerId ? { ...item, x, y } : item)),
		);
	}, []);

	const handleReset = useCallback(() => {
		setIsResetting(true);
		setHasMoved(false);
		topZRef.current = PLAYGROUND_SEEDS.length + 12;
		setItems(createInitialItems());
	}, []);

	return (
		<section
			id="stickers"
			aria-labelledby="stickers-heading"
			className="relative -mt-px flex min-h-dvh scroll-mt-16 flex-col justify-center overflow-hidden bg-background py-16 sm:py-24"
		>
			{/* Feathered top/bottom blend + subtle Latverian ambient glow */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-radial from-primary/10 via-[#070a09]/80 to-[#070a09]"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-[#070a09] to-transparent"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#070a09] to-transparent"
			/>

			<div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 sm:px-6">
				{/* Section Header */}
				<div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
					<div>
						<h2
							id="stickers-heading"
							className="font-display text-4xl leading-none font-bold tracking-wide text-foreground uppercase sm:text-5xl"
						>
							Drag. Layer. Suit Up<span className="text-primary">.</span>
						</h2>
						<p className="mt-2.5 max-w-xl text-sm text-muted-foreground sm:text-base">
							Grab any forged relic or comic stamp below and drop it onto the frame — just like in
							the Studio.
						</p>
					</div>
					<span className="font-mono text-xs tracking-wider text-accent-silver">
						{categoryCounts.relics} RELICS · {categoryCounts.arcane} ARCANE FX ·{" "}
						{categoryCounts.stamps} STAMPS
					</span>
				</div>

				{/* Full-Width Bounded Interactive Playground Card */}
				<div className="overflow-hidden rounded-2xl border border-white/14 bg-[#111715]">
					{/* Pure, unobstructed drag stage */}
					<div ref={stageRef} className="relative h-108 w-full overflow-hidden sm:h-120 lg:h-128">
						{/* Subtle dot-matrix studio mat + radial spotlight */}
						<div
							aria-hidden="true"
							className="booth-sticker-dots pointer-events-none absolute inset-0 opacity-90"
						/>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 bg-radial from-primary/12 via-transparent to-black/45"
						/>

						{/* Centered Recessed Sample Print Target (non-interactive target to decorate) */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-1/2 z-1 w-38 -translate-x-1/2 -translate-y-1/2 select-none sm:w-56 lg:w-64"
						>
							<div className="overflow-hidden rounded-xl border border-white/14 bg-[#070a09] p-2.5 sm:p-3">
								<div className="relative aspect-4/5 overflow-hidden rounded-lg border border-accent-silver/25 bg-surface">
									<img
										src="/images/sample-portrait.webp"
										alt=""
										aria-hidden="true"
										draggable={false}
										loading="lazy"
										width={320}
										height={400}
										className="size-full object-cover object-top"
									/>
									<div className="absolute inset-0 bg-linear-to-t from-[#050807]/75 via-transparent to-transparent" />
								</div>
								<div className="mt-2 text-center">
									<p className="font-regal text-xs font-bold tracking-[0.2em] text-foreground uppercase sm:text-sm">
										DOOMBOOTH
									</p>
									<p className="font-mono text-[8px] tracking-widest text-accent-silver sm:text-[9px]">
										DEC 2026 · EARTH-616
									</p>
								</div>
							</div>
						</div>

						{/* Bounded Draggable Stickers */}
						{items.map((item) => {
							const entry = stickerLookup.get(item.stickerId);
							if (!entry) return null;
							return (
								<DraggableSticker
									key={item.stickerId}
									item={item}
									definition={entry.def}
									src={entry.src}
									stageRef={stageRef}
									isResetting={isResetting}
									onBringToFront={handleBringToFront}
									onCommitPosition={handleCommitPosition}
								/>
							);
						})}
					</div>

					{/* Structured bottom action bar (stacks cleanly on mobile, inline on tablet/desktop) */}
					<div className="flex flex-col gap-3 border-t border-white/10 bg-[#0c110f] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
						<div className="flex items-center justify-between gap-3 sm:justify-start">
							<span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
								Drag to place
								<span className="hidden sm:inline"> · Bounded stage</span>
							</span>
							{hasMoved ? (
								<Button
									type="button"
									size="sm"
									variant="ghost"
									onClick={handleReset}
									className="booth-tactile h-7 rounded-full px-2.5 text-xs text-accent-silver hover:bg-surface-elevated hover:text-foreground"
								>
									<RotateCcwIcon data-icon="inline-start" aria-hidden="true" />
									Reset
								</Button>
							) : null}
						</div>

						<Button
							size="sm"
							onClick={onOpenCamera}
							className="booth-tactile h-9 w-full rounded-full px-4 text-xs font-semibold sm:h-8 sm:w-auto"
						>
							<BoothCameraIcon data-icon="inline-start" aria-hidden="true" />
							Try With Your Photo
						</Button>
					</div>
				</div>
			</div>
		</section>
	);
});
