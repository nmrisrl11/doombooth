import { type DoomIconProps, IconBase } from "@/components/icons/icon-base";

/**
 * Photobooth print-tray export icon (`Download PNG`).
 */
export function ExportPrintIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M7 4h10" />
			<path d="M12 4v11" />
			<path d="m8 11 4 4 4-4" />
			<path d="M4 15v3a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 18v-3" />
		</IconBase>
	);
}

/**
 * Clean framed export-share arrow replacing the 3-node graph `Share2Icon`.
 */
export function BoothShareIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M18.5 13.5V18a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 18V8.5A2.5 2.5 0 0 1 6.5 6H11" />
			<path d="M15 4h5v5" />
			<path d="M11 13 20 4" />
		</IconBase>
	);
}

/**
 * Darkroom countdown shutter timer for Capture controls.
 */
export function ShutterTimerIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M10 2.5h4" />
			<path d="M12 2.5v3" />
			<path d="m18.5 7 1.5-1.5" />
			<circle cx="12" cy="13.5" r="7.5" />
			<path d="M12 13.5V9.5" />
			<path d="m12 13.5 2.5 1.5" />
		</IconBase>
	);
}

/**
 * Front/rear lens swap matching `BoothCameraIcon`'s silhouette.
 */
export function SwitchLensIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<rect x="3" y="6.5" width="18" height="13.5" rx="3" />
			<path d="M15.5 6.5V5a1 1 0 0 1 1-1h1.5a1 1 0 0 1 1 1v1.5" />
			<path d="M9 12.2a3.2 3.2 0 0 1 5.6-1.2" />
			<path d="M14.6 9.5v2h-2" />
			<path d="M15 14.3a3.2 3.2 0 0 1-5.6 1.2" />
			<path d="M9.4 17v-2h2" />
		</IconBase>
	);
}

/**
 * Symmetry-axis mirror flip for live camera preview & sticker overlay.
 */
export function MirrorFlipIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<path d="M12 3v3" />
			<path d="M12 10.5v3" />
			<path d="M12 18v3" />
			<path d="M8.5 7.5 4 12l4.5 4.5Z" />
			<path d="M15.5 7.5 20 12l-4.5 4.5Z" />
		</IconBase>
	);
}

/**
 * Camera-lens padlock for Privacy Dialog's "Browser-Only Camera" pillar.
 */
export function LocalLensLockIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
			<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
			<circle cx="12" cy="15.5" r="1.75" />
		</IconBase>
	);
}

/**
 * On-device processor with inner canvas frame for Privacy Dialog's "On-Device Canvas Export" pillar.
 */
export function CanvasCoreIcon(props: DoomIconProps) {
	return (
		<IconBase {...props}>
			<rect x="5.5" y="5.5" width="13" height="13" rx="2.5" />
			<rect x="9" y="9" width="6" height="6" rx="1" />
			<path d="M9.5 3v2.5" />
			<path d="M14.5 3v2.5" />
			<path d="M9.5 18.5V21" />
			<path d="M14.5 18.5V21" />
			<path d="M3 9.5h2.5" />
			<path d="M3 14.5h2.5" />
			<path d="M18.5 9.5H21" />
			<path d="M18.5 14.5H21" />
		</IconBase>
	);
}
