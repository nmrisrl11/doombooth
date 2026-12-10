import { afterEach, describe, expect, it, vi } from "vitest";
import { APP_CONFIG, DEFAULT_ENTRY_STEP, TICKET_LIMITS } from "@/config/app";
import {
	createBoothStore,
	DEFAULT_PHOTO_TRANSFORM,
	DEFAULT_TICKET_STAMP,
	PHOTO_TRANSFORM_BOUNDS,
} from "@/store/booth-store";
import { DOOMSDAY_THEME } from "@/themes/doomsday";
import type { CapturedPhoto } from "@/themes/types";

function makePhoto(id: string, isObjectUrl = true): CapturedPhoto {
	return {
		id,
		src: `blob:https://doombooth.local/${id}`,
		width: 1280,
		height: 720,
		isObjectUrl,
		capturedAt: 1700000000000,
	};
}

describe("booth-store", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("initializes with theme defaults and entry step", () => {
		const store = createBoothStore(DOOMSDAY_THEME);
		const state = store.getState();

		expect(state.step).toBe(DEFAULT_ENTRY_STEP);
		expect(state.layoutId).toBe("strip-4");
		expect(state.slots).toHaveLength(4);
		expect(state.frameId).toBe(DOOMSDAY_THEME.defaultFrameId);
		expect(state.filterId).toBe(DOOMSDAY_THEME.defaultFilterId);
		expect(state.stampText).toBe(DOOMSDAY_THEME.defaultStampText);
		expect(state.stickers).toHaveLength(0);
	});

	it("preserves slots on layout change and revokes overflow object URLs", () => {
		const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
		const store = createBoothStore(DOOMSDAY_THEME);

		store.getState().setSlotPhoto(0, makePhoto("p1"));
		store.getState().setSlotPhoto(1, makePhoto("p2"));
		store.getState().setSlotPhoto(2, makePhoto("p3"));

		store.getState().setLayoutId("story-9-16");
		expect(store.getState().slots).toHaveLength(1);
		expect(store.getState().slots[0]?.id).toBe("p1");
		expect(revokeSpy).toHaveBeenCalledTimes(2);
		expect(revokeSpy).toHaveBeenCalledWith("blob:https://doombooth.local/p2");
		expect(revokeSpy).toHaveBeenCalledWith("blob:https://doombooth.local/p3");
	});

	it("revokes object URLs when replacing, clearing, or resetting photos", () => {
		const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
		const store = createBoothStore(DOOMSDAY_THEME);

		store.getState().setSlotPhoto(0, makePhoto("old"));
		store.getState().setSlotPhoto(0, makePhoto("new"));
		expect(revokeSpy).toHaveBeenCalledWith("blob:https://doombooth.local/old");

		store.getState().clearSlotPhoto(0);
		expect(revokeSpy).toHaveBeenCalledWith("blob:https://doombooth.local/new");
		expect(store.getState().slots[0]).toBeNull();

		store.getState().setSlotPhoto(1, makePhoto("keep-until-reset"));
		store.getState().resetSession("capture");
		expect(revokeSpy).toHaveBeenCalledWith("blob:https://doombooth.local/keep-until-reset");
		expect(store.getState().step).toBe("capture");
	});

	it("manages stickers with clamping, z-order, flip, and max limit", () => {
		const store = createBoothStore(DOOMSDAY_THEME);
		const sample = DOOMSDAY_THEME.stickers[0];

		const firstId = store.getState().addSticker(sample);
		const secondId = store.getState().addSticker(sample);
		expect(firstId).toBeTruthy();
		expect(secondId).toBeTruthy();
		expect(store.getState().selectedStickerId).toBe(secondId);

		store.getState().updateSticker(firstId!, { x: 2, y: -1, scale: 5, rotation: 270 });
		const updated = store.getState().stickers.find((s) => s.id === firstId)!;
		expect(updated.x).toBe(0.98);
		expect(updated.y).toBe(0.02);
		expect(updated.scale).toBe(0.9);
		expect(updated.rotation).toBe(-90);

		store.getState().toggleStickerFlipX(firstId!);
		expect(store.getState().stickers.find((s) => s.id === firstId)?.flipX).toBe(true);

		store.getState().bringStickerToFront(firstId!);
		expect(store.getState().stickers.at(-1)?.id).toBe(firstId);

		store.getState().removeSticker(secondId!);
		expect(store.getState().stickers).toHaveLength(1);
		expect(store.getState().selectedStickerId).toBeNull();

		// Enforces maxStickers cap
		for (let i = 0; i < APP_CONFIG.maxStickers + 5; i++) {
			store.getState().addSticker(sample);
		}
		expect(store.getState().stickers).toHaveLength(APP_CONFIG.maxStickers);

		store.getState().clearStickers();
		expect(store.getState().stickers).toHaveLength(0);
		expect(store.getState().selectedStickerId).toBeNull();
	});

	it("clamps Suit Up photoTransform values and resets them on layout/clear actions", () => {
		const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
		const store = createBoothStore(DOOMSDAY_THEME);

		store.getState().setLayoutId("suit-4-5");
		store.getState().setSuitId("sovereign-white-cloak");
		expect(store.getState().suitId).toBe("sovereign-white-cloak");

		store.getState().setPhotoTransform({ offsetX: 5, offsetY: -5, scale: 9, rotation: 90 });
		expect(store.getState().photoTransform).toEqual({
			offsetX: PHOTO_TRANSFORM_BOUNDS.maxOffset,
			offsetY: PHOTO_TRANSFORM_BOUNDS.minOffset,
			scale: PHOTO_TRANSFORM_BOUNDS.maxScale,
			rotation: PHOTO_TRANSFORM_BOUNDS.maxRotation,
		});

		store.getState().resetPhotoTransform();
		expect(store.getState().photoTransform).toEqual(DEFAULT_PHOTO_TRANSFORM);

		store.getState().setSlotPhoto(0, makePhoto("suit-shot"));
		store.getState().setPhotoTransform({ scale: 1.5 });
		store.getState().clearAllPhotos();
		expect(revokeSpy).toHaveBeenCalledWith("blob:https://doombooth.local/suit-shot");
		expect(store.getState().slots).toEqual([null]);
		expect(store.getState().photoTransform).toEqual(DEFAULT_PHOTO_TRANSFORM);
	});

	it("enforces max lengths for title and stamp text and revokes out-of-bounds photos", () => {
		const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
		const store = createBoothStore(DOOMSDAY_THEME);

		store.getState().setTitleText("X".repeat(APP_CONFIG.maxTitleLength + 20));
		store.getState().setStampText("Y".repeat(APP_CONFIG.maxStampLength + 20));
		store.getState().setShowStamp(false);

		expect(store.getState().titleText).toHaveLength(APP_CONFIG.maxTitleLength);
		expect(store.getState().stampText).toHaveLength(APP_CONFIG.maxStampLength);
		expect(store.getState().showStamp).toBe(false);

		store.getState().setSlotPhoto(99, makePhoto("oob-photo"));
		expect(revokeSpy).toHaveBeenCalledWith("blob:https://doombooth.local/oob-photo");
	});

	it("updates and clamps Cinema Ticket Stamp fields and resets them on session reset", () => {
		const store = createBoothStore(DOOMSDAY_THEME);
		expect(store.getState().ticketStamp).toEqual(DEFAULT_TICKET_STAMP);

		store.getState().setTicketStamp({
			enabled: true,
			format: "DOLBY",
			date: "DEC 18 2026 EXTRA",
			row: "ABCDEF",
			seat: "123456",
			theater: "SCREEN 01 VERY LONG THEATER NAME",
		});

		const ticket = store.getState().ticketStamp;
		expect(ticket.enabled).toBe(true);
		expect(ticket.format).toBe("DOLBY");
		expect(ticket.date).toHaveLength(TICKET_LIMITS.maxDateLength);
		expect(ticket.row).toHaveLength(TICKET_LIMITS.maxRowLength);
		expect(ticket.seat).toHaveLength(TICKET_LIMITS.maxSeatLength);
		expect(ticket.theater).toHaveLength(TICKET_LIMITS.maxTheaterLength);

		store.getState().resetSession("capture");
		expect(store.getState().ticketStamp).toEqual(DEFAULT_TICKET_STAMP);
	});
});
