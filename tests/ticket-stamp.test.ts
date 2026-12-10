import { describe, expect, it, vi } from "vitest";
import { LAYOUT_PRESETS } from "@/lib/layouts";
import {
	buildCinemaTicketSvg,
	drawCinemaTicketStamp,
	getTicketStubGeometry,
	TICKET_ASPECT_RATIO,
} from "@/lib/ticket-stamp";
import { DEFAULT_TICKET_STAMP } from "@/store/booth-store";

function createMockTicketContext() {
	const ctx = {
		save: vi.fn(),
		restore: vi.fn(),
		translate: vi.fn(),
		rotate: vi.fn(),
		beginPath: vi.fn(),
		moveTo: vi.fn(),
		lineTo: vi.fn(),
		quadraticCurveTo: vi.fn(),
		arc: vi.fn(),
		closePath: vi.fn(),
		fill: vi.fn(),
		stroke: vi.fn(),
		clip: vi.fn(),
		rect: vi.fn(),
		fillRect: vi.fn(),
		fillText: vi.fn(),
		setLineDash: vi.fn(),
		measureText: vi.fn((text: string) => ({ width: text.length * 8 })),
		shadowColor: "",
		shadowBlur: 0,
		shadowOffsetY: 0,
		fillStyle: "",
		strokeStyle: "",
		lineWidth: 1,
		font: "",
		textAlign: "left",
		textBaseline: "alphabetic",
	};
	return { ctx: ctx as unknown as CanvasRenderingContext2D, spies: ctx };
}

describe("Cinema Ticket Stamp", () => {
	it("computes normalized pixel geometry matching sticker coordinates across all 5 layouts", () => {
		for (const layout of LAYOUT_PRESETS) {
			const geom = getTicketStubGeometry(layout, DEFAULT_TICKET_STAMP);
			expect(geom.cx).toBeCloseTo(DEFAULT_TICKET_STAMP.x * layout.width, 5);
			expect(geom.cy).toBeCloseTo(DEFAULT_TICKET_STAMP.y * layout.height, 5);
			expect(geom.width / geom.height).toBeCloseTo(TICKET_ASPECT_RATIO, 5);
			expect(geom.rotation).toBe(DEFAULT_TICKET_STAMP.rotation);
		}
	});

	it("builds a valid escaped SVG preview matching ticket labels", () => {
		const svg = buildCinemaTicketSvg({
			...DEFAULT_TICKET_STAMP,
			enabled: true,
			format: "IMAX",
			date: "dec 16",
			row: "a",
			seat: "7",
			theater: "A&B IMAX",
		});

		expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
		expect(svg).toContain("IMAX");
		expect(svg).toContain("DEC 16");
		expect(svg).toContain("ROW A · SEAT 7");
		expect(svg).toContain("ADMIT ONE · A&amp;B IMAX");
	});

	it("does nothing when ticketStamp.enabled is false", () => {
		const { ctx, spies } = createMockTicketContext();
		drawCinemaTicketStamp(ctx, LAYOUT_PRESETS[0], { ...DEFAULT_TICKET_STAMP, enabled: false });
		expect(spies.fill).not.toHaveBeenCalled();
		expect(spies.fillText).not.toHaveBeenCalled();
	});

	it("translates, rotates, and draws format, date, row/seat, theater, tear line, and barcode", () => {
		const { ctx, spies } = createMockTicketContext();
		const ticket = {
			...DEFAULT_TICKET_STAMP,
			enabled: true,
			format: "IMAX" as const,
			date: "dec 16",
			row: "f",
			seat: "09",
			theater: "imax laser",
			x: 0.5,
			y: 0.25,
			scale: 0.4,
			rotation: 12,
		};

		drawCinemaTicketStamp(ctx, LAYOUT_PRESETS[2], ticket);

		expect(spies.translate).toHaveBeenCalledWith(
			0.5 * LAYOUT_PRESETS[2].width,
			0.25 * LAYOUT_PRESETS[2].height,
		);
		expect(spies.rotate).toHaveBeenCalledWith((12 * Math.PI) / 180);
		expect(spies.setLineDash).toHaveBeenCalled();

		const renderedTexts = spies.fillText.mock.calls.map((call) => call[0]);
		expect(renderedTexts).toContain("IMAX");
		expect(renderedTexts).toContain("DEC 16");
		expect(renderedTexts).toContain("ROW F · SEAT 09");
		expect(renderedTexts).toContain("ADMIT ONE · IMAX LASER");
		expect(renderedTexts).toContain("F09");
	});

	it("falls back cleanly to default labels when fields are blank", () => {
		const { ctx, spies } = createMockTicketContext();
		drawCinemaTicketStamp(ctx, LAYOUT_PRESETS[1], {
			...DEFAULT_TICKET_STAMP,
			enabled: true,
			format: "DOLBY",
			date: "   ",
			row: "",
			seat: "",
			theater: "",
		});

		const renderedTexts = spies.fillText.mock.calls.map((call) => call[0]);
		expect(renderedTexts).toContain("DOLBY");
		expect(renderedTexts).toContain("DEC 16");
		expect(renderedTexts).toContain("ROW H · SEAT 12");
		expect(renderedTexts).toContain("ADMIT ONE · SCREEN 01");
	});
});
