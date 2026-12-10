import { create } from "zustand";
import { APP_CONFIG, DEFAULT_ENTRY_STEP, STICKER_BOUNDS, TICKET_LIMITS } from "@/config/app";
import { clamp, DEFAULT_LAYOUT_ID, getLayoutPreset } from "@/lib/layouts";
import { getInitialBoothStep } from "@/lib/routing";
import { createUniqueId } from "@/lib/utils";
import { DOOMSDAY_THEME } from "@/themes/doomsday";
import type {
	BoothStep,
	CapturedPhoto,
	CinemaTicketStamp,
	LayoutId,
	PhotoTransform,
	PlacedSticker,
	StickerDefinition,
	SuitBadgeMode,
	ThemePack,
} from "@/themes/types";

export const DEFAULT_TICKET_STAMP: CinemaTicketStamp = {
	enabled: false,
	format: "IMAX",
	date: "DEC 16",
	row: "H",
	seat: "12",
	theater: "SCREEN 01",
	x: 0.72,
	y: 0.78,
	scale: 0.42,
	rotation: -3,
};

export const DEFAULT_PHOTO_TRANSFORM: PhotoTransform = {
	offsetX: 0,
	offsetY: 0,
	scale: 1,
	rotation: 0,
};

export const PHOTO_TRANSFORM_BOUNDS = {
	minOffset: -0.5,
	maxOffset: 0.5,
	minScale: 0.65,
	maxScale: 2.4,
	minRotation: -30,
	maxRotation: 30,
} as const;

function revokePhotoIfObjectUrl(photo: CapturedPhoto | null | undefined): void {
	if (
		photo?.isObjectUrl &&
		typeof URL !== "undefined" &&
		typeof URL.revokeObjectURL === "function"
	) {
		URL.revokeObjectURL(photo.src);
	}
}

function createEmptySlots(layoutId: LayoutId): (CapturedPhoto | null)[] {
	const count = getLayoutPreset(layoutId).slotCount;
	return Array.from({ length: count }, () => null);
}

function normalizeRotation(degrees: number): number {
	const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
	return Object.is(wrapped, -0) ? 0 : wrapped;
}

export interface StickerPatch {
	readonly x?: number;
	readonly y?: number;
	readonly scale?: number;
	readonly rotation?: number;
	readonly flipX?: boolean;
}

export interface BoothState {
	readonly step: BoothStep;
	readonly layoutId: LayoutId;
	readonly slots: readonly (CapturedPhoto | null)[];
	readonly frameId: string;
	readonly filterId: string;
	readonly titleText: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	readonly ticketStamp: CinemaTicketStamp;
	readonly suitId: string;
	readonly suitBadge: SuitBadgeMode;
	readonly photoTransform: PhotoTransform;
	readonly stickers: readonly PlacedSticker[];
	readonly selectedStickerId: string | null;

	setStep: (step: BoothStep) => void;
	setLayoutId: (layoutId: LayoutId) => void;
	setSlotPhoto: (index: number, photo: CapturedPhoto) => void;
	clearSlotPhoto: (index: number) => void;
	clearAllPhotos: () => void;
	setFrameId: (frameId: string) => void;
	setFilterId: (filterId: string) => void;
	setTitleText: (text: string) => void;
	setStampText: (text: string) => void;
	setShowStamp: (show: boolean) => void;
	setTicketStamp: (patch: Partial<CinemaTicketStamp>) => void;
	setSuitId: (suitId: string) => void;
	setSuitBadge: (badge: SuitBadgeMode) => void;
	setPhotoTransform: (patch: Partial<PhotoTransform>) => void;
	resetPhotoTransform: () => void;
	addSticker: (sticker: Pick<StickerDefinition, "id" | "defaultScale">) => string | null;
	updateSticker: (id: string, patch: StickerPatch) => void;
	toggleStickerFlipX: (id: string) => void;
	bringStickerToFront: (id: string) => void;
	removeSticker: (id: string) => void;
	clearStickers: () => void;
	selectSticker: (id: string | null) => void;
	resetSession: (nextStep?: BoothStep) => void;
}

export function createBoothStore(theme: ThemePack = DOOMSDAY_THEME) {
	const defaultSuitId = theme.suitTemplate?.id ?? theme.suitTemplates?.[0]?.id ?? "";

	return create<BoothState>((set, get) => ({
		step: getInitialBoothStep(),
		layoutId: DEFAULT_LAYOUT_ID,
		slots: createEmptySlots(DEFAULT_LAYOUT_ID),
		frameId: theme.defaultFrameId,
		filterId: theme.defaultFilterId,
		titleText: theme.defaultTitleText,
		stampText: theme.defaultStampText,
		showStamp: true,
		ticketStamp: DEFAULT_TICKET_STAMP,
		suitId: defaultSuitId,
		suitBadge: "title",
		photoTransform: DEFAULT_PHOTO_TRANSFORM,
		stickers: [],
		selectedStickerId: null,

		setStep: (step) => set({ step }),

		setLayoutId: (layoutId) => {
			const current = get();
			if (current.layoutId === layoutId) return;

			const nextCount = getLayoutPreset(layoutId).slotCount;
			// Clean up any overflow Object URLs when switching from 4-slot to 1-slot layout.
			for (let i = nextCount; i < current.slots.length; i++) {
				revokePhotoIfObjectUrl(current.slots[i]);
			}

			const nextSlots: (CapturedPhoto | null)[] = Array.from(
				{ length: nextCount },
				(_, idx) => current.slots[idx] ?? null,
			);

			set({ layoutId, slots: nextSlots, photoTransform: DEFAULT_PHOTO_TRANSFORM });
		},

		setSlotPhoto: (index, photo) => {
			const current = get();
			if (index < 0 || index >= current.slots.length) {
				revokePhotoIfObjectUrl(photo);
				return;
			}

			const previous = current.slots[index];
			if (previous && previous.src !== photo.src) {
				revokePhotoIfObjectUrl(previous);
			}

			const nextSlots = current.slots.slice();
			nextSlots[index] = photo;
			set({ slots: nextSlots });
		},

		clearSlotPhoto: (index) => {
			const current = get();
			if (index < 0 || index >= current.slots.length) return;

			const previous = current.slots[index];
			if (!previous) return;
			revokePhotoIfObjectUrl(previous);

			const nextSlots = current.slots.slice();
			nextSlots[index] = null;
			set({ slots: nextSlots });
		},

		clearAllPhotos: () => {
			const current = get();
			for (const slot of current.slots) {
				revokePhotoIfObjectUrl(slot);
			}
			set({ slots: createEmptySlots(current.layoutId), photoTransform: DEFAULT_PHOTO_TRANSFORM });
		},

		setFrameId: (frameId) => set({ frameId }),

		setFilterId: (filterId) => set({ filterId }),

		setTitleText: (text) => set({ titleText: text.slice(0, APP_CONFIG.maxTitleLength) }),

		setStampText: (text) => set({ stampText: text.slice(0, APP_CONFIG.maxStampLength) }),

		setShowStamp: (showStamp) => set({ showStamp }),

		setTicketStamp: (patch) =>
			set((state) => ({
				ticketStamp: {
					enabled: patch.enabled !== undefined ? patch.enabled : state.ticketStamp.enabled,
					format: patch.format !== undefined ? patch.format : state.ticketStamp.format,
					date:
						patch.date !== undefined
							? patch.date.slice(0, TICKET_LIMITS.maxDateLength)
							: state.ticketStamp.date,
					row:
						patch.row !== undefined
							? patch.row.slice(0, TICKET_LIMITS.maxRowLength)
							: state.ticketStamp.row,
					seat:
						patch.seat !== undefined
							? patch.seat.slice(0, TICKET_LIMITS.maxSeatLength)
							: state.ticketStamp.seat,
					theater:
						patch.theater !== undefined
							? patch.theater.slice(0, TICKET_LIMITS.maxTheaterLength)
							: state.ticketStamp.theater,
					x:
						patch.x !== undefined
							? clamp(patch.x, STICKER_BOUNDS.minPos, STICKER_BOUNDS.maxPos)
							: state.ticketStamp.x,
					y:
						patch.y !== undefined
							? clamp(patch.y, STICKER_BOUNDS.minPos, STICKER_BOUNDS.maxPos)
							: state.ticketStamp.y,
					scale:
						patch.scale !== undefined
							? clamp(patch.scale, 0.18, STICKER_BOUNDS.maxScale)
							: state.ticketStamp.scale,
					rotation:
						patch.rotation !== undefined
							? normalizeRotation(patch.rotation)
							: state.ticketStamp.rotation,
				},
			})),

		setSuitId: (suitId) => set({ suitId }),

		setSuitBadge: (suitBadge) => set({ suitBadge }),

		setPhotoTransform: (patch) =>
			set((state) => ({
				photoTransform: {
					offsetX:
						patch.offsetX !== undefined
							? clamp(
									patch.offsetX,
									PHOTO_TRANSFORM_BOUNDS.minOffset,
									PHOTO_TRANSFORM_BOUNDS.maxOffset,
								)
							: state.photoTransform.offsetX,
					offsetY:
						patch.offsetY !== undefined
							? clamp(
									patch.offsetY,
									PHOTO_TRANSFORM_BOUNDS.minOffset,
									PHOTO_TRANSFORM_BOUNDS.maxOffset,
								)
							: state.photoTransform.offsetY,
					scale:
						patch.scale !== undefined
							? clamp(patch.scale, PHOTO_TRANSFORM_BOUNDS.minScale, PHOTO_TRANSFORM_BOUNDS.maxScale)
							: state.photoTransform.scale,
					rotation:
						patch.rotation !== undefined
							? clamp(
									patch.rotation,
									PHOTO_TRANSFORM_BOUNDS.minRotation,
									PHOTO_TRANSFORM_BOUNDS.maxRotation,
								)
							: state.photoTransform.rotation,
				},
			})),

		resetPhotoTransform: () => set({ photoTransform: DEFAULT_PHOTO_TRANSFORM }),

		addSticker: (stickerDef) => {
			const current = get();
			if (current.stickers.length >= APP_CONFIG.maxStickers) {
				return null;
			}

			const preset = getLayoutPreset(current.layoutId);
			const safeTopNorm = preset.safeZones.top / preset.height;
			const safeBottomNorm = 1 - preset.safeZones.bottom / preset.height;
			const centerY = (safeTopNorm + safeBottomNorm) / 2;

			// Small deterministic stagger so consecutive taps don't hide each other.
			const offsetIndex = current.stickers.length % 5;
			const staggerX = (offsetIndex - 2) * 0.03;
			const staggerY = (offsetIndex - 2) * 0.025;

			const id = createUniqueId("stk");
			const placed: PlacedSticker = {
				id,
				stickerId: stickerDef.id,
				x: clamp(0.5 + staggerX, 0.15, 0.85),
				y: clamp(centerY + staggerY, 0.15, 0.82),
				scale: clamp(stickerDef.defaultScale, STICKER_BOUNDS.minScale, STICKER_BOUNDS.maxScale),
				rotation: 0,
				flipX: false,
			};

			set({
				stickers: [...current.stickers, placed],
				selectedStickerId: id,
			});
			return id;
		},

		updateSticker: (id, patch) => {
			set((state) => {
				let changed = false;
				const nextStickers = state.stickers.map((item) => {
					if (item.id !== id) return item;
					changed = true;
					return {
						...item,
						x:
							patch.x !== undefined
								? clamp(patch.x, STICKER_BOUNDS.minPos, STICKER_BOUNDS.maxPos)
								: item.x,
						y:
							patch.y !== undefined
								? clamp(patch.y, STICKER_BOUNDS.minPos, STICKER_BOUNDS.maxPos)
								: item.y,
						scale:
							patch.scale !== undefined
								? clamp(patch.scale, STICKER_BOUNDS.minScale, STICKER_BOUNDS.maxScale)
								: item.scale,
						rotation:
							patch.rotation !== undefined ? normalizeRotation(patch.rotation) : item.rotation,
						flipX: patch.flipX !== undefined ? patch.flipX : item.flipX,
					};
				});
				return changed ? { stickers: nextStickers } : state;
			});
		},

		toggleStickerFlipX: (id) => {
			set((state) => ({
				stickers: state.stickers.map((item) =>
					item.id === id ? { ...item, flipX: !item.flipX } : item,
				),
			}));
		},

		bringStickerToFront: (id) => {
			set((state) => {
				const idx = state.stickers.findIndex((item) => item.id === id);
				if (idx === -1 || idx === state.stickers.length - 1) return state;
				const target = state.stickers[idx];
				const next = state.stickers.filter((item) => item.id !== id);
				next.push(target);
				return { stickers: next };
			});
		},

		removeSticker: (id) => {
			set((state) => ({
				stickers: state.stickers.filter((item) => item.id !== id),
				selectedStickerId: state.selectedStickerId === id ? null : state.selectedStickerId,
			}));
		},

		clearStickers: () => set({ stickers: [], selectedStickerId: null }),

		selectSticker: (selectedStickerId) => set({ selectedStickerId }),

		resetSession: (nextStep) => {
			const current = get();
			for (const slot of current.slots) {
				revokePhotoIfObjectUrl(slot);
			}
			set({
				step: nextStep ?? DEFAULT_ENTRY_STEP,
				layoutId: DEFAULT_LAYOUT_ID,
				slots: createEmptySlots(DEFAULT_LAYOUT_ID),
				frameId: theme.defaultFrameId,
				filterId: theme.defaultFilterId,
				titleText: theme.defaultTitleText,
				stampText: theme.defaultStampText,
				showStamp: true,
				ticketStamp: DEFAULT_TICKET_STAMP,
				suitId: defaultSuitId,
				suitBadge: "title",
				photoTransform: DEFAULT_PHOTO_TRANSFORM,
				stickers: [],
				selectedStickerId: null,
			});
		},
	}));
}

export const useBoothStore = createBoothStore(DOOMSDAY_THEME);
