import { type DoomIconProps, IconBase } from "@/components/icons/icon-base";

/**
 * Signature DOOMBOOTH instant camera echoing `public/favicon.svg`:
 * top titanium band seam, raised right shutter, left flash pill, and centered lens.
 */
export function BoothCameraIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<rect x="3" y="6.5" width="18" height="13.5" rx="3" />
			<path d="M15.5 6.5V5a1 1 0 0 1 1-1h1.5a1 1 0 0 1 1 1v1.5" />
			<path d="M3 10.5h18" />
			<path d="M6.5 8.5h2" />
			<circle cx="12" cy="15" r="2.75" />
		</IconBase>
	);
}

/**
 * Disabled / blocked variant of `BoothCameraIcon` for camera permission errors.
 */
export function BoothCameraOffIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M2 2l20 20" />
			<path d="M10.5 6.5H18a3 3 0 0 1 3 3v6.5" />
			<path d="M15.5 6.5V5a1 1 0 0 1 1-1h1.5a1 1 0 0 1 1 1v1.5" />
			<path d="M14.5 10.5H21" />
			<path d="M18.2 20H6a3 3 0 0 1-3-3V9.5a3 3 0 0 1 1.6-2.65" />
			<path d="M3 10.5h4.5" />
			<path d="M10.1 13.1a2.75 2.75 0 0 0 3.8 3.8" />
		</IconBase>
	);
}

/**
 * 4-point capturing spark echoing the star highlight in `public/favicon.svg`
 * — replaces generic `SparklesIcon` for Stickers / Relics surfaces.
 */
export function StudioRelicsIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8Z" />
			<path d="M18.5 15v5" />
			<path d="M16 17.5h5" />
		</IconBase>
	);
}

/**
 * Photobooth print frame with inner photo window and bottom title plate.
 */
export function StudioFramesIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<rect x="4" y="3" width="16" height="18" rx="2" />
			<rect x="7.5" y="6.5" width="9" height="8.5" rx="1" />
			<path d="M8.5 18h7" />
		</IconBase>
	);
}

/**
 * Overlapping darkroom color-grade prism circles for the Filters tab.
 */
export function StudioFiltersIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<circle cx="12" cy="8.5" r="4.5" />
			<circle cx="8.5" cy="14.5" r="4.5" />
			<circle cx="15.5" cy="14.5" r="4.5" />
		</IconBase>
	);
}

/**
 * Tactile emboss stamp for the bottom-plate Stamp tab.
 */
export function StudioStampIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M5 20h14" />
			<path d="M4 16a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1H4v-1Z" />
			<path d="M10 14v-3.2a2.5 2.5 0 1 1 4 0V14" />
		</IconBase>
	);
}

/**
 * Mini 4-cut strip paired with a poster frame for the Formats navigation link.
 */
export function FormatsStripIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<rect x="3.5" y="3.5" width="7" height="17" rx="1.5" />
			<path d="M3.5 9h7" />
			<path d="M3.5 14.5h7" />
			<rect x="13.5" y="5.5" width="7" height="13" rx="1.5" />
		</IconBase>
	);
}

/**
 * Forged faceted shield with checkmark for local-only privacy indicators.
 */
export function VaultShieldIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M12 2.5 19.5 5.5v6c0 4.6-3.2 8.2-7.5 10-4.3-1.8-7.5-5.4-7.5-10v-6Z" />
			<path d="m9 12.2 2.1 2.1 4.1-4.3" />
		</IconBase>
	);
}

/**
 * Framed darkroom upload tray with upward print arrow.
 */
export function UploadTrayIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M4 15v3a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 18v-3" />
			<path d="M4 8.5V6.5A2.5 2.5 0 0 1 6.5 4H8" />
			<path d="M20 8.5V6.5A2.5 2.5 0 0 0 17.5 4H16" />
			<path d="M12 15.5V4.5" />
			<path d="m8 8.5 4-4 4 4" />
		</IconBase>
	);
}

/**
 * Viewfinder corner brackets framing a proof-inspection aperture (`Preview & Save`).
 */
export function PrintProofIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8" />
			<path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8" />
			<path d="M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16" />
			<path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
			<circle cx="12" cy="12" r="3.25" />
		</IconBase>
	);
}

/**
 * 6-blade camera iris aperture ring used while compositing full-resolution PNGs.
 */
export function ApertureSpinnerIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<circle cx="12" cy="12" r="9.5" />
			<path d="m14.3 8 4.8 8.2" />
			<path d="M9.7 8h9.5" />
			<path d="M7.4 12 12.1 3.8" />
			<path d="M9.7 16 4.9 7.8" />
			<path d="M14.3 16H4.8" />
			<path d="M16.6 12 11.9 20.2" />
		</IconBase>
	);
}
