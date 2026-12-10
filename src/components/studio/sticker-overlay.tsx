import { RotateCwIcon, Trash2Icon } from "lucide-react";
import { memo, useCallback, useMemo, useRef } from "react";
import { MirrorFlipIcon } from "@/components/icons";
import { STICKER_BOUNDS } from "@/config/app";
import { clamp } from "@/lib/layouts";
import { svgToDataUrl } from "@/lib/svg-loader";
import { buildCinemaTicketSvg, TICKET_ASPECT_RATIO } from "@/lib/ticket-stamp";
import { cn } from "@/lib/utils";
import type { StickerPatch } from "@/store/booth-store";
import type { CinemaTicketStamp, PlacedSticker, StickerDefinition } from "@/themes/types";

const TICKET_OVERLAY_ID = "__cinema-ticket__";
const TICKET_DEFINITION: StickerDefinition = {
	id: TICKET_OVERLAY_ID,
	name: "Cinema Ticket",
	category: "stamps",
	aspectRatio: TICKET_ASPECT_RATIO,
	defaultScale: 0.42,
	svg: "",
};

interface StickerOverlayProps {
	readonly stickers: readonly PlacedSticker[];
	readonly definitions: readonly StickerDefinition[];
	readonly selectedStickerId: string | null;
	readonly ticketStamp?: CinemaTicketStamp;
	readonly onUpdateTicketStamp?: (patch: Partial<CinemaTicketStamp>) => void;
	readonly onSelect: (id: string | null) => void;
	readonly onBringToFront: (id: string) => void;
	readonly onUpdate: (id: string, patch: StickerPatch) => void;
	readonly onToggleFlipX: (id: string) => void;
	readonly onRemove: (id: string) => void;
}

interface StickerNodeProps {
	readonly sticker: PlacedSticker;
	readonly definition: StickerDefinition;
	readonly dataUrl: string;
	readonly isSelected: boolean;
	readonly allowFlip?: boolean;
	readonly stageRef: React.RefObject<HTMLDivElement | null>;
	readonly onSelect: (id: string) => void;
	readonly onBringToFront: (id: string) => void;
	readonly onUpdate: (id: string, patch: StickerPatch) => void;
	readonly onToggleFlipX: (id: string) => void;
	readonly onRemove: (id: string) => void;
}

interface DragSession {
	readonly pointerId: number;
	readonly startClientX: number;
	readonly startClientY: number;
	readonly startX: number;
	readonly startY: number;
	readonly stageWidth: number;
	readonly stageHeight: number;
	latestX: number;
	latestY: number;
}

interface TransformSession {
	readonly pointerId: number;
	readonly centerX: number;
	readonly centerY: number;
	readonly startDistance: number;
	readonly startAngleDeg: number;
	readonly startScale: number;
	readonly startRotation: number;
	latestScale: number;
	latestRotation: number;
}

const StickerNode = memo(function StickerNode({
	sticker,
	definition,
	dataUrl,
	isSelected,
	allowFlip = true,
	stageRef,
	onSelect,
	onBringToFront,
	onUpdate,
	onToggleFlipX,
	onRemove,
}: StickerNodeProps) {
	const nodeRef = useRef<HTMLDivElement | null>(null);
	const dragRef = useRef<DragSession | null>(null);
	const transformRef = useRef<TransformSession | null>(null);

	const handleBodyPointerDown = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			// Ignore secondary buttons or clicks originating from handle/action buttons.
			if (event.button !== 0 && event.pointerType === "mouse") return;
			if ((event.target as HTMLElement).closest("[data-sticker-control]")) return;

			event.stopPropagation();
			onSelect(sticker.id);
			onBringToFront(sticker.id);

			const stageEl = stageRef.current;
			if (!stageEl) return;
			const rect = stageEl.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return;

			event.currentTarget.setPointerCapture(event.pointerId);
			dragRef.current = {
				pointerId: event.pointerId,
				startClientX: event.clientX,
				startClientY: event.clientY,
				startX: sticker.x,
				startY: sticker.y,
				stageWidth: rect.width,
				stageHeight: rect.height,
				latestX: sticker.x,
				latestY: sticker.y,
			};
		},
		[onBringToFront, onSelect, stageRef, sticker.id, sticker.x, sticker.y],
	);

	const handleBodyPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
		const session = dragRef.current;
		const node = nodeRef.current;
		if (!session || session.pointerId !== event.pointerId || !node) return;

		// Write directly to DOM style during track phase for 1:1 60/120fps tracking.
		const dx = (event.clientX - session.startClientX) / session.stageWidth;
		const dy = (event.clientY - session.startClientY) / session.stageHeight;
		const nextX = clamp(session.startX + dx, STICKER_BOUNDS.minPos, STICKER_BOUNDS.maxPos);
		const nextY = clamp(session.startY + dy, STICKER_BOUNDS.minPos, STICKER_BOUNDS.maxPos);

		session.latestX = nextX;
		session.latestY = nextY;
		node.style.left = `${nextX * 100}%`;
		node.style.top = `${nextY * 100}%`;
	}, []);

	const handleBodyPointerEnd = useCallback(
		(event: React.PointerEvent<HTMLDivElement>) => {
			const session = dragRef.current;
			if (!session || session.pointerId !== event.pointerId) return;
			dragRef.current = null;
			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}
			onUpdate(sticker.id, { x: session.latestX, y: session.latestY });
		},
		[onUpdate, sticker.id],
	);

	const handleTransformPointerDown = useCallback(
		(event: React.PointerEvent<HTMLButtonElement>) => {
			event.stopPropagation();
			const node = nodeRef.current;
			if (!node) return;

			const box = node.getBoundingClientRect();
			const centerX = box.left + box.width / 2;
			const centerY = box.top + box.height / 2;
			const dx = event.clientX - centerX;
			const dy = event.clientY - centerY;
			const startDistance = Math.max(12, Math.hypot(dx, dy));
			const startAngleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

			event.currentTarget.setPointerCapture(event.pointerId);
			transformRef.current = {
				pointerId: event.pointerId,
				centerX,
				centerY,
				startDistance,
				startAngleDeg,
				startScale: sticker.scale,
				startRotation: sticker.rotation,
				latestScale: sticker.scale,
				latestRotation: sticker.rotation,
			};
		},
		[sticker.rotation, sticker.scale],
	);

	const handleTransformPointerMove = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
		const session = transformRef.current;
		const node = nodeRef.current;
		if (!session || session.pointerId !== event.pointerId || !node) return;

		const dx = event.clientX - session.centerX;
		const dy = event.clientY - session.centerY;
		const distance = Math.max(12, Math.hypot(dx, dy));
		const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

		const nextScale = clamp(
			session.startScale * (distance / session.startDistance),
			STICKER_BOUNDS.minScale,
			STICKER_BOUNDS.maxScale,
		);
		const nextRotation = session.startRotation + (angleDeg - session.startAngleDeg);

		session.latestScale = nextScale;
		session.latestRotation = nextRotation;

		node.style.width = `${nextScale * 100}%`;
		node.style.transform = `translate(-50%, -50%) rotate(${nextRotation}deg)`;
	}, []);

	const handleTransformPointerEnd = useCallback(
		(event: React.PointerEvent<HTMLButtonElement>) => {
			const session = transformRef.current;
			if (!session || session.pointerId !== event.pointerId) return;
			transformRef.current = null;
			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}
			onUpdate(sticker.id, {
				scale: session.latestScale,
				rotation: session.latestRotation,
			});
		},
		[onUpdate, sticker.id],
	);

	const handleKeyDown = useCallback(
		(event: React.KeyboardEvent<HTMLDivElement>) => {
			const step = event.shiftKey ? 0.04 : 0.01;
			switch (event.key) {
				case "ArrowLeft":
					event.preventDefault();
					onUpdate(sticker.id, { x: sticker.x - step });
					break;
				case "ArrowRight":
					event.preventDefault();
					onUpdate(sticker.id, { x: sticker.x + step });
					break;
				case "ArrowUp":
					event.preventDefault();
					onUpdate(sticker.id, { y: sticker.y - step });
					break;
				case "ArrowDown":
					event.preventDefault();
					onUpdate(sticker.id, { y: sticker.y + step });
					break;
				case "[":
					event.preventDefault();
					onUpdate(sticker.id, { rotation: sticker.rotation - 10 });
					break;
				case "]":
					event.preventDefault();
					onUpdate(sticker.id, { rotation: sticker.rotation + 10 });
					break;
				case "+":
				case "=":
					event.preventDefault();
					onUpdate(sticker.id, { scale: sticker.scale + 0.03 });
					break;
				case "-":
				case "_":
					event.preventDefault();
					onUpdate(sticker.id, { scale: sticker.scale - 0.03 });
					break;
				case "Delete":
				case "Backspace":
					event.preventDefault();
					onRemove(sticker.id);
					break;
			}
		},
		[onRemove, onUpdate, sticker.id, sticker.rotation, sticker.scale, sticker.x, sticker.y],
	);

	return (
		<div
			ref={nodeRef}
			data-sticker-node="true"
			role="button"
			tabIndex={0}
			aria-label={`${definition.name} sticker. Drag to move, or use arrow keys to nudge, brackets to rotate, Delete to remove.`}
			aria-pressed={isSelected}
			onPointerDown={handleBodyPointerDown}
			onPointerMove={handleBodyPointerMove}
			onPointerUp={handleBodyPointerEnd}
			onPointerCancel={handleBodyPointerEnd}
			onKeyDown={handleKeyDown}
			style={{
				left: `${sticker.x * 100}%`,
				top: `${sticker.y * 100}%`,
				width: `${sticker.scale * 100}%`,
				aspectRatio: `${definition.aspectRatio}`,
				transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
				touchAction: "none",
			}}
			className={cn(
				"absolute cursor-grab select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing",
				isSelected && "ring-2 ring-accent-glow/90 ring-offset-2 ring-offset-background/40",
			)}
		>
			<img
				src={dataUrl}
				alt=""
				crossOrigin="anonymous"
				draggable={false}
				className={cn(
					"pointer-events-none size-full object-contain",
					sticker.flipX && "-scale-x-100",
				)}
			/>

			{isSelected ? (
				<>
					{/* Top-left Delete button */}
					<button
						type="button"
						data-sticker-control="delete"
						aria-label={`Remove ${definition.name} sticker`}
						onClick={(event) => {
							event.stopPropagation();
							onRemove(sticker.id);
						}}
						className="booth-tactile absolute -top-3.5 -left-3.5 flex size-7 items-center justify-center rounded-full border border-border bg-destructive text-destructive-foreground shadow-md before:absolute before:-inset-2 before:content-['']"
					>
						<Trash2Icon aria-hidden="true" className="size-3.5" />
					</button>

					{/* Top-right Flip Horizontal button */}
					{allowFlip ? (
						<button
							type="button"
							data-sticker-control="flip"
							aria-label={`Flip ${definition.name} sticker horizontally`}
							onClick={(event) => {
								event.stopPropagation();
								onToggleFlipX(sticker.id);
							}}
							className="booth-tactile absolute -top-3.5 -right-3.5 flex size-7 items-center justify-center rounded-full border border-accent-silver/40 bg-surface text-foreground shadow-md before:absolute before:-inset-2 before:content-['']"
						>
							<MirrorFlipIcon aria-hidden="true" className="size-3.5" />
						</button>
					) : null}

					{/* Bottom-right Scale & Rotate drag handle */}
					<button
						type="button"
						data-sticker-control="transform"
						aria-label={`Drag to scale and rotate ${definition.name} sticker`}
						onPointerDown={handleTransformPointerDown}
						onPointerMove={handleTransformPointerMove}
						onPointerUp={handleTransformPointerEnd}
						onPointerCancel={handleTransformPointerEnd}
						style={{ touchAction: "none" }}
						className="absolute -right-3.5 -bottom-3.5 flex size-7 cursor-nwse-resize items-center justify-center rounded-full border border-accent-silver/50 bg-primary text-primary-foreground shadow-md before:absolute before:-inset-2.5 before:content-['']"
					>
						<RotateCwIcon aria-hidden="true" className="size-3.5" />
					</button>
				</>
			) : null}
		</div>
	);
});

export const StickerOverlay = memo(function StickerOverlay({
	stickers,
	definitions,
	selectedStickerId,
	ticketStamp,
	onUpdateTicketStamp,
	onSelect,
	onBringToFront,
	onUpdate,
	onToggleFlipX,
	onRemove,
}: StickerOverlayProps) {
	const stageRef = useRef<HTMLDivElement | null>(null);

	const defMap = useMemo(() => {
		const map = new Map<string, { def: StickerDefinition; dataUrl: string }>();
		for (const def of definitions) {
			map.set(def.id, { def, dataUrl: def.imageSrc ?? svgToDataUrl(def.svg) });
		}
		return map;
	}, [definitions]);

	const ticketDataUrl = useMemo(
		() => (ticketStamp?.enabled ? svgToDataUrl(buildCinemaTicketSvg(ticketStamp)) : null),
		[ticketStamp],
	);

	const handleTicketUpdate = useCallback(
		(_id: string, patch: StickerPatch) => {
			onUpdateTicketStamp?.({
				x: patch.x,
				y: patch.y,
				scale: patch.scale,
				rotation: patch.rotation,
			});
		},
		[onUpdateTicketStamp],
	);

	const handleTicketRemove = useCallback(() => {
		onUpdateTicketStamp?.({ enabled: false });
		onSelect(null);
	}, [onSelect, onUpdateTicketStamp]);

	const noopTicketAction = useCallback(() => {}, []);

	return (
		<div
			ref={stageRef}
			onPointerDown={(event) => {
				if (event.target === event.currentTarget) {
					onSelect(null);
				}
			}}
			className="absolute inset-0 overflow-hidden"
		>
			{ticketStamp?.enabled && ticketDataUrl ? (
				<StickerNode
					key={TICKET_OVERLAY_ID}
					sticker={{
						id: TICKET_OVERLAY_ID,
						stickerId: TICKET_OVERLAY_ID,
						x: ticketStamp.x,
						y: ticketStamp.y,
						scale: ticketStamp.scale,
						rotation: ticketStamp.rotation,
						flipX: false,
					}}
					definition={TICKET_DEFINITION}
					dataUrl={ticketDataUrl}
					isSelected={selectedStickerId === TICKET_OVERLAY_ID}
					allowFlip={false}
					stageRef={stageRef}
					onSelect={onSelect}
					onBringToFront={noopTicketAction}
					onUpdate={handleTicketUpdate}
					onToggleFlipX={noopTicketAction}
					onRemove={handleTicketRemove}
				/>
			) : null}

			{stickers.map((placed) => {
				const entry = defMap.get(placed.stickerId);
				if (!entry) return null;
				return (
					<StickerNode
						key={placed.id}
						sticker={placed}
						definition={entry.def}
						dataUrl={entry.dataUrl}
						isSelected={placed.id === selectedStickerId}
						stageRef={stageRef}
						onSelect={onSelect}
						onBringToFront={onBringToFront}
						onUpdate={onUpdate}
						onToggleFlipX={onToggleFlipX}
						onRemove={onRemove}
					/>
				);
			})}
		</div>
	);
});
