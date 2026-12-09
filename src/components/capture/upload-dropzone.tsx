import { AlertCircleIcon, ShieldCheckIcon, UploadIcon } from "lucide-react";
import { memo, useCallback, useId, useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UploadDropzoneProps {
	readonly slotCount: number;
	readonly uploadError: string | null;
	readonly onUploadFiles: (files: FileList | File[]) => void;
}

export const UploadDropzone = memo(function UploadDropzone({
	slotCount,
	uploadError,
	onUploadFiles,
}: UploadDropzoneProps) {
	const [isDraggingFiles, setIsDraggingFiles] = useState(false);
	const bulkFileInputId = useId();
	const bulkFileInputRef = useRef<HTMLInputElement | null>(null);

	const handleDrop = useCallback(
		(event: React.DragEvent<HTMLDivElement>) => {
			event.preventDefault();
			setIsDraggingFiles(false);
			if (event.dataTransfer.files.length > 0) {
				onUploadFiles(event.dataTransfer.files);
			}
		},
		[onUploadFiles],
	);

	return (
		<>
			<div
				onDragOver={(event) => {
					event.preventDefault();
					setIsDraggingFiles(true);
				}}
				onDragLeave={() => setIsDraggingFiles(false)}
				onDrop={handleDrop}
				className={cn(
					"relative flex min-h-72 flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed p-8 text-center transition-colors duration-150 sm:min-h-88",
					isDraggingFiles
						? "border-primary bg-primary/10"
						: "border-border/80 bg-background/75 hover:border-accent-silver/40",
				)}
			>
				<div
					aria-hidden="true"
					className="booth-halftone pointer-events-none absolute inset-0 opacity-35"
				/>

				<div className="relative z-10 flex flex-col items-center">
					<div className="mb-4 flex size-13 items-center justify-center rounded-xl border border-border bg-surface-elevated text-accent-glow">
						<UploadIcon aria-hidden="true" className="size-6" />
					</div>

					<h2 className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
						Upload {slotCount > 1 ? `up to ${slotCount} photos` : "your photo"}
					</h2>
					<p className="mt-2 max-w-sm text-sm text-muted-foreground">
						Drop images here or browse your device gallery to fill your film roll.
					</p>

					<label htmlFor={bulkFileInputId} className="sr-only">
						Choose photos to upload
					</label>
					<input
						id={bulkFileInputId}
						ref={bulkFileInputRef}
						type="file"
						accept="image/*"
						multiple={slotCount > 1}
						onChange={(event) => {
							if (event.target.files && event.target.files.length > 0) {
								onUploadFiles(event.target.files);
								event.target.value = "";
							}
						}}
						className="sr-only"
					/>

					<Button
						size="lg"
						onClick={() => bulkFileInputRef.current?.click()}
						className="booth-tactile mt-6"
					>
						<UploadIcon data-icon="inline-start" aria-hidden="true" />
						Choose {slotCount > 1 ? "Photos" : "Photo"}
					</Button>

					{uploadError ? (
						<Alert variant="destructive" className="mt-5 max-w-sm">
							<AlertCircleIcon aria-hidden="true" />
							<AlertDescription>{uploadError}</AlertDescription>
						</Alert>
					) : null}
				</div>
			</div>

			{/* Matching bottom footer strip so Camera & Upload modes share identical geometry */}
			<div className="flex h-15 items-center justify-between gap-2 px-2 pt-2.5 pb-1 text-xs text-muted-foreground">
				<span className="inline-flex items-center gap-1.5">
					<ShieldCheckIcon aria-hidden="true" className="size-3.5 text-accent-silver" />
					<span>Processed 100% locally in your browser</span>
				</span>
				<span className="hidden font-mono text-[11px] text-accent-silver/80 sm:inline">
					PNG · JPG · WEBP
				</span>
			</div>
		</>
	);
});
