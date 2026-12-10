import { traceRoundedRect } from "@/lib/canvas-utils";
import { computeStickerCanvasGeometry } from "@/lib/layouts";
import type { CinemaTicketStamp, LayoutPreset, Rect } from "@/themes/types";

const FONT_DISPLAY = '"Oswald Variable", "Oswald", sans-serif';
const FONT_MONO = '"JetBrains Mono Variable", "JetBrains Mono", monospace';

export const TICKET_BASE_WIDTH = 400;
export const TICKET_BASE_HEIGHT = 104;
export const TICKET_ASPECT_RATIO = TICKET_BASE_WIDTH / TICKET_BASE_HEIGHT;

// Deterministic mini barcode bar weights (1 = narrow, 2 = medium, 3 = wide)
const BARCODE_PATTERN = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1] as const;

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

function getTicketLabels(ticket: CinemaTicketStamp) {
	return {
		format: ticket.format,
		date: (ticket.date.trim() || "DEC 16").toUpperCase(),
		row: (ticket.row.trim() || "H").toUpperCase(),
		seat: (ticket.seat.trim() || "12").toUpperCase(),
		theater: (ticket.theater.trim() || "SCREEN 01").toUpperCase(),
	};
}

/**
 * Computes exact pixel geometry for the Cinema Ticket Stub from its normalized
 * `x`, `y`, `scale`, and `rotation` transform — matching `StickerOverlay` 1:1.
 */
export function getTicketStubGeometry(layout: LayoutPreset, ticket: CinemaTicketStamp) {
	const geom = computeStickerCanvasGeometry(
		{ x: ticket.x, y: ticket.y, scale: ticket.scale },
		TICKET_ASPECT_RATIO,
		layout.width,
		layout.height,
	);
	return {
		...geom,
		rotation: ticket.rotation,
	};
}

/**
 * Builds an inline SVG representation of the Cinema Ticket Stub for instant,
 * razor-sharp DOM drag/scale/rotate interaction in `StickerOverlay`.
 */
export function buildCinemaTicketSvg(ticket: CinemaTicketStamp): string {
	const labels = getTicketLabels(ticket);
	const formatPillWidth = Math.min(118, Math.max(46, labels.format.length * 10 + 18));
	const dateX = 18 + formatPillWidth + 10;

	const totalUnits = BARCODE_PATTERN.reduce((acc, w) => acc + w + 1, 0);
	const stubX = 300;
	const stubW = 86;
	const unitW = stubW / totalUnits;
	let cursorX = stubX;
	const bars: string[] = [];
	for (const weight of BARCODE_PATTERN) {
		const barW = Math.max(1.2, weight * unitW);
		bars.push(
			`<rect x="${cursorX.toFixed(1)}" y="18" width="${barW.toFixed(1)}" height="46" fill="rgba(226,232,240,0.88)" />`,
		);
		cursorX += (weight + 1) * unitW;
	}

	const ticketPath =
		"M12 1 H388 Q399 1 399 12 V43 A9 9 0 0 0 399 61 V92 Q399 103 388 103 H12 Q1 103 1 92 V61 A9 9 0 0 0 1 43 V12 Q1 1 12 1 Z";

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 104" width="400" height="104">
	<defs>
		<clipPath id="ticket-clip"><path d="${ticketPath}" /></clipPath>
	</defs>
	<path d="${ticketPath}" fill="rgba(8,13,11,0.94)" stroke="rgba(203,213,225,0.45)" stroke-width="1.6" />
	<rect x="0" y="0" width="400" height="5" fill="#22c55e" clip-path="url(#ticket-clip)" />
	<line x1="288" y1="10" x2="288" y2="94" stroke="rgba(148,163,184,0.45)" stroke-width="1.2" stroke-dasharray="4 4" />
	<rect x="18" y="16" width="${formatPillWidth}" height="22" rx="5" fill="rgba(22,163,74,0.22)" stroke="rgba(34,197,94,0.65)" stroke-width="1.1" />
	<text x="${(18 + formatPillWidth / 2).toFixed(1)}" y="31" text-anchor="middle" fill="#4ade80" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700">${escapeXml(labels.format)}</text>
	<text x="${dateX}" y="33" fill="#f8fafc" font-family="Oswald Variable, Oswald, Impact, sans-serif" font-size="20" font-weight="700" letter-spacing="0.04em">${escapeXml(labels.date)}</text>
	<text x="18" y="61" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" font-weight="600">ROW ${escapeXml(labels.row)} · SEAT ${escapeXml(labels.seat)}</text>
	<text x="18" y="83" fill="#94a3b8" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="500">ADMIT ONE · ${escapeXml(labels.theater)}</text>
	${bars.join("")}
	<text x="343" y="83" text-anchor="middle" fill="#cbd5e1" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="600">${escapeXml(labels.row + labels.seat)}</text>
</svg>`;
}

/**
 * Traces a cinema ticket outline with semicircular left/right side notches.
 */
function traceNotchedTicket(ctx: CanvasRenderingContext2D, rect: Rect, notchR: number): void {
	const r = rect.radius ?? 10;
	const midY = rect.y + rect.height / 2;

	ctx.beginPath();
	ctx.moveTo(rect.x + r, rect.y);
	ctx.lineTo(rect.x + rect.width - r, rect.y);
	ctx.quadraticCurveTo(rect.x + rect.width, rect.y, rect.x + rect.width, rect.y + r);
	ctx.lineTo(rect.x + rect.width, midY - notchR);
	ctx.arc(rect.x + rect.width, midY, notchR, -Math.PI / 2, Math.PI / 2, true);
	ctx.lineTo(rect.x + rect.width, rect.y + rect.height - r);
	ctx.quadraticCurveTo(
		rect.x + rect.width,
		rect.y + rect.height,
		rect.x + rect.width - r,
		rect.y + rect.height,
	);
	ctx.lineTo(rect.x + r, rect.y + rect.height);
	ctx.quadraticCurveTo(rect.x, rect.y + rect.height, rect.x, rect.y + rect.height - r);
	ctx.lineTo(rect.x, midY + notchR);
	ctx.arc(rect.x, midY, notchR, Math.PI / 2, -Math.PI / 2, true);
	ctx.lineTo(rect.x, rect.y + r);
	ctx.quadraticCurveTo(rect.x, rect.y, rect.x + r, rect.y);
	ctx.closePath();
}

/**
 * Deterministically draws the perforated obsidian & emerald Cinema Ticket Stub
 * at its user-positioned normalized `(x, y, scale, rotation)` transform.
 */
export function drawCinemaTicketStamp(
	ctx: CanvasRenderingContext2D,
	layout: LayoutPreset,
	ticket: CinemaTicketStamp,
): void {
	if (!ticket.enabled) return;

	const geom = getTicketStubGeometry(layout, ticket);
	const scale = geom.width / TICKET_BASE_WIDTH;
	const rect: Rect = {
		x: -geom.width / 2,
		y: -geom.height / 2,
		width: geom.width,
		height: geom.height,
		radius: 12 * scale,
	};
	const notchR = Math.round(9 * scale);
	const tearX = rect.x + rect.width * 0.72;
	const labels = getTicketLabels(ticket);

	ctx.save();
	ctx.translate(geom.cx, geom.cy);
	if (geom.rotation !== 0) {
		ctx.rotate((geom.rotation * Math.PI) / 180);
	}

	// Subtle drop shadow so the ticket stub reads crisply over any frame or photo
	ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
	ctx.shadowBlur = Math.round(18 * scale);
	ctx.shadowOffsetY = Math.round(6 * scale);

	traceNotchedTicket(ctx, rect, notchR);
	ctx.fillStyle = "rgba(8, 13, 11, 0.94)";
	ctx.fill();

	// Reset shadow before crisp borders and typography
	ctx.shadowColor = "transparent";
	ctx.shadowBlur = 0;
	ctx.shadowOffsetY = 0;

	// Outer forged-silver hairline border
	traceNotchedTicket(ctx, rect, notchR);
	ctx.strokeStyle = "rgba(203, 213, 225, 0.42)";
	ctx.lineWidth = Math.max(1, 1.5 * scale);
	ctx.stroke();

	// Top Latverian emerald accent bar clipped to the ticket silhouette
	ctx.save();
	traceNotchedTicket(ctx, rect, notchR);
	ctx.clip();
	ctx.fillStyle = "#22c55e";
	ctx.fillRect(rect.x, rect.y, rect.width, Math.max(3, Math.round(4 * scale)));
	ctx.restore();

	// Vertical perforated tear line
	ctx.save();
	ctx.beginPath();
	ctx.setLineDash([Math.round(4 * scale), Math.round(4 * scale)]);
	ctx.moveTo(tearX, rect.y + Math.round(10 * scale));
	ctx.lineTo(tearX, rect.y + rect.height - Math.round(10 * scale));
	ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
	ctx.lineWidth = Math.max(1, 1.2 * scale);
	ctx.stroke();
	ctx.restore();

	// Left section: Format pill + Date + Row/Seat + Theater
	const padX = rect.x + Math.round(18 * scale);
	const leftMaxW = tearX - padX - Math.round(12 * scale);

	const pillH = Math.round(22 * scale);
	const pillY = rect.y + Math.round(16 * scale);
	ctx.font = `700 ${Math.round(12 * scale)}px ${FONT_MONO}`;
	const formatWidth = ctx.measureText(labels.format).width;
	const pillW = Math.min(leftMaxW * 0.48, formatWidth + Math.round(16 * scale));

	traceRoundedRect(ctx, { x: padX, y: pillY, width: pillW, height: pillH, radius: 5 * scale });
	ctx.fillStyle = "rgba(22, 163, 74, 0.22)";
	ctx.fill();
	ctx.strokeStyle = "rgba(34, 197, 94, 0.65)";
	ctx.lineWidth = Math.max(1, 1 * scale);
	ctx.stroke();

	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "#4ade80";
	ctx.fillText(labels.format, padX + pillW / 2, pillY + pillH / 2 + 0.5, pillW - 6);

	// Date next to format pill
	ctx.textAlign = "left";
	ctx.fillStyle = "#f8fafc";
	ctx.font = `700 ${Math.round(20 * scale)}px ${FONT_DISPLAY}`;
	const dateX = padX + pillW + Math.round(10 * scale);
	ctx.fillText(labels.date, dateX, pillY + pillH / 2 + 1, tearX - dateX - Math.round(10 * scale));

	// Row / Seat line
	const metaY = rect.y + Math.round(56 * scale);
	ctx.fillStyle = "#e2e8f0";
	ctx.font = `600 ${Math.round(14 * scale)}px ${FONT_MONO}`;
	ctx.fillText(`ROW ${labels.row} · SEAT ${labels.seat}`, padX, metaY, leftMaxW);

	// Screen / Theater sub-line
	const subY = rect.y + Math.round(79 * scale);
	ctx.fillStyle = "#94a3b8";
	ctx.font = `500 ${Math.round(10.5 * scale)}px ${FONT_MONO}`;
	ctx.fillText(`ADMIT ONE · ${labels.theater}`, padX, subY, leftMaxW);

	// Right stub section: mini barcode + stub code
	const stubPadX = tearX + Math.round(12 * scale);
	const stubW = rect.x + rect.width - stubPadX - Math.round(14 * scale);
	const barTop = rect.y + Math.round(18 * scale);
	const barHeight = Math.round(46 * scale);
	const totalUnits = BARCODE_PATTERN.reduce((acc, w) => acc + w + 1, 0);
	const unitW = stubW / totalUnits;

	ctx.fillStyle = "rgba(226, 232, 240, 0.86)";
	let cursorX = stubPadX;
	for (const weight of BARCODE_PATTERN) {
		const barW = Math.max(1, weight * unitW);
		ctx.fillRect(cursorX, barTop, barW, barHeight);
		cursorX += (weight + 1) * unitW;
	}

	// Stub seat code under barcode
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "#cbd5e1";
	ctx.font = `600 ${Math.round(10.5 * scale)}px ${FONT_MONO}`;
	ctx.fillText(
		`${labels.row}${labels.seat}`,
		stubPadX + stubW / 2,
		rect.y + Math.round(79 * scale),
		stubW,
	);

	ctx.restore();
}
