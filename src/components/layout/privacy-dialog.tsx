import { memo } from "react";
import { CanvasCoreIcon, LocalLensLockIcon, VaultShieldIcon } from "@/components/icons";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

interface PrivacyDialogProps {
	readonly open: boolean;
	readonly onOpenChange: (open: boolean) => void;
}

const PRIVACY_PILLARS = [
	{
		icon: VaultShieldIcon,
		title: "Zero Server Uploads",
		body: "DOOMBOOTH has no backend, database, or cloud gallery. Your photos never leave your device.",
	},
	{
		icon: LocalLensLockIcon,
		title: "Browser-Only Camera",
		body: "Camera access is used strictly for the live viewfinder and stops immediately when you leave Capture.",
	},
	{
		icon: CanvasCoreIcon,
		title: "On-Device Canvas Export",
		body: "Frames, filters, stickers, and full-resolution PNGs are rendered locally using the HTML5 Canvas API.",
	},
] as const;

export const PrivacyDialog = memo(function PrivacyDialog({
	open,
	onOpenChange,
}: PrivacyDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="border border-border bg-card sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="font-display text-2xl font-bold tracking-wide text-foreground uppercase">
						Privacy &amp; Local Processing
					</DialogTitle>
					<DialogDescription>
						Every photo you snap or upload stays strictly inside your browser session.
					</DialogDescription>
				</DialogHeader>

				<Separator />

				<div className="flex flex-col gap-3.5 py-1">
					{PRIVACY_PILLARS.map((item) => {
						const Icon = item.icon;
						return (
							<div key={item.title} className="flex items-start gap-3">
								<div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-accent-glow">
									<Icon aria-hidden="true" className="size-4" />
								</div>
								<div className="flex flex-col gap-0.5">
									<h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
									<p className="text-xs leading-relaxed text-muted-foreground">{item.body}</p>
								</div>
							</div>
						);
					})}
				</div>

				<DialogFooter showCloseButton />
			</DialogContent>
		</Dialog>
	);
});
