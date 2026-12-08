import { CameraIcon, LayoutGridIcon, MenuIcon, ShieldCheckIcon, UploadIcon } from "lucide-react";
import { memo, useState } from "react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { BoothStep } from "@/themes/types";

interface BoothHeaderProps {
	readonly step: BoothStep;
	readonly canEnterStudio: boolean;
	readonly onNavigate: (step: BoothStep) => void;
	readonly onOpenCamera: () => void;
	readonly onOpenUpload: () => void;
	readonly onOpenPrivacy: () => void;
}

export const BoothHeader = memo(function BoothHeader({
	step,
	canEnterStudio,
	onNavigate,
	onOpenCamera,
	onOpenUpload,
	onOpenPrivacy,
}: BoothHeaderProps) {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	return (
		<header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
			{/* Subtle 1px Latverian emerald top energy seam */}
			<div
				aria-hidden="true"
				className="h-px w-full bg-linear-to-r from-transparent via-primary/70 to-transparent"
			/>

			<div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
				<button
					type="button"
					onClick={() => onNavigate("hero")}
					aria-label="Return to DOOMBOOTH home"
					className="booth-tactile shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					<BrandLogo size="sm" />
				</button>

				{step === "hero" ? (
					<>
						{/* Centered cinema-microsite navigation on desktop */}
						<nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
							<a
								href="#formats"
								className="font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
							>
								Formats
							</a>
							<span aria-hidden="true" className="font-mono text-xs text-border">
								/
							</span>
							<button
								type="button"
								onClick={onOpenUpload}
								className="font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
							>
								Upload
							</button>
							<span aria-hidden="true" className="font-mono text-xs text-border">
								/
							</span>
							<button
								type="button"
								onClick={onOpenPrivacy}
								className="font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
							>
								Privacy
							</button>
						</nav>

						{/* Right CTA + Mobile Sheet */}
						<div className="flex shrink-0 items-center gap-2">
							<Button size="sm" onClick={onOpenCamera} className="booth-tactile">
								<CameraIcon data-icon="inline-start" aria-hidden="true" />
								<span>Open Camera</span>
							</Button>

							<Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
								<SheetTrigger asChild>
									<Button
										size="icon-sm"
										variant="outline"
										aria-label="Open menu"
										className="md:hidden"
									>
										<MenuIcon aria-hidden="true" />
									</Button>
								</SheetTrigger>
								<SheetContent side="right" className="border-l border-border bg-card">
									<SheetHeader>
										<SheetTitle className="font-display text-xl font-bold tracking-widest text-foreground uppercase">
											DOOMBOOTH
										</SheetTitle>
										<SheetDescription>100% browser-based Doomsday photobooth.</SheetDescription>
									</SheetHeader>

									<Separator />

									<div className="flex flex-col gap-2 px-4">
										<Button
											className="w-full justify-start"
											onClick={() => {
												setMobileMenuOpen(false);
												onOpenCamera();
											}}
										>
											<CameraIcon data-icon="inline-start" aria-hidden="true" />
											Open Camera
										</Button>
										<Button
											variant="outline"
											className="w-full justify-start"
											onClick={() => {
												setMobileMenuOpen(false);
												onOpenUpload();
											}}
										>
											<UploadIcon data-icon="inline-start" aria-hidden="true" />
											Upload Photo
										</Button>
										<Button
											variant="ghost"
											className="w-full justify-start text-muted-foreground hover:text-foreground"
											asChild
										>
											<a href="#formats" onClick={() => setMobileMenuOpen(false)}>
												<LayoutGridIcon data-icon="inline-start" aria-hidden="true" />
												View Export Formats
											</a>
										</Button>
										<Button
											variant="ghost"
											className="w-full justify-start text-muted-foreground hover:text-foreground"
											onClick={() => {
												setMobileMenuOpen(false);
												onOpenPrivacy();
											}}
										>
											<ShieldCheckIcon data-icon="inline-start" aria-hidden="true" />
											Privacy &amp; Local Processing
										</Button>
									</div>
								</SheetContent>
							</Sheet>
						</div>
					</>
				) : (
					<nav aria-label="Booth steps" className="flex shrink-0 items-center gap-1.5 sm:gap-5">
						<button
							type="button"
							aria-current={step === "capture" ? "step" : undefined}
							onClick={() => onNavigate("capture")}
							className={cn(
								"booth-tactile inline-flex items-center gap-1.5 rounded-md px-1 py-1 font-mono text-[11px] tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-2 sm:px-1.5 sm:text-xs sm:tracking-widest",
								step === "capture"
									? "text-foreground"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							<span
								aria-hidden="true"
								className={cn(
									"size-1.5 shrink-0 rounded-full transition-colors",
									step === "capture" ? "bg-accent-glow" : "bg-border",
								)}
							/>
							<span className="hidden text-accent-silver/70 sm:inline">01</span>
							<span>Capture</span>
						</button>

						<span aria-hidden="true" className="font-mono text-[11px] text-border sm:text-xs">
							/
						</span>

						<button
							type="button"
							disabled={!canEnterStudio}
							aria-current={step === "studio" ? "step" : undefined}
							onClick={() => onNavigate("studio")}
							className={cn(
								"booth-tactile inline-flex items-center gap-1.5 rounded-md px-1 py-1 font-mono text-[11px] tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 sm:gap-2 sm:px-1.5 sm:text-xs sm:tracking-widest",
								step === "studio"
									? "text-foreground"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							<span
								aria-hidden="true"
								className={cn(
									"size-1.5 shrink-0 rounded-full transition-colors",
									step === "studio" ? "bg-accent-glow" : "bg-border",
								)}
							/>
							<span className="hidden text-accent-silver/70 sm:inline">02</span>
							<span>Studio</span>
						</button>
					</nav>
				)}
			</div>
		</header>
	);
});
