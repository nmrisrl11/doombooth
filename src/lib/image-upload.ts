import type { CapturedPhoto } from "@/themes/types";

function createUploadId(): string {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
		return crypto.randomUUID();
	}
	return `upl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function decodeImageFile(file: File): Promise<CapturedPhoto | null> {
	return new Promise((resolve) => {
		const objectUrl = URL.createObjectURL(file);
		const img = new Image();
		img.decoding = "async";

		img.onload = () => {
			resolve({
				id: createUploadId(),
				src: objectUrl,
				width: img.naturalWidth || 1080,
				height: img.naturalHeight || 1080,
				isObjectUrl: true,
				mirrored: false,
				capturedAt: Date.now(),
			});
		};

		img.onerror = () => {
			URL.revokeObjectURL(objectUrl);
			resolve(null);
		};

		img.src = objectUrl;
	});
}

/**
 * Converts user-selected image files into `CapturedPhoto` entries backed by Object URLs.
 * Non-image or undecodable files are skipped cleanly with automatic URL cleanup.
 */
export async function filesToCapturedPhotos(
	files: FileList | readonly File[],
	maxCount: number,
): Promise<CapturedPhoto[]> {
	const imageFiles = Array.from(files)
		.filter((file) => file.type.startsWith("image/"))
		.slice(0, Math.max(0, maxCount));

	const decoded = await Promise.all(imageFiles.map(decodeImageFile));
	return decoded.filter((photo): photo is CapturedPhoto => photo !== null);
}
