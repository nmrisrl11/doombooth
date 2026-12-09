import {
	CameraIcon,
	ChevronDownIcon,
	LayoutGridIcon,
	ShieldCheckIcon,
	SparklesIcon,
} from "lucide-react";
import { Fragment, memo, useCallback, useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BoothStep } from "@/themes/types";

interface BoothHeaderProps {
	readonly step: BoothStep;
	readonly canEnterStudio: boolean;
	readonly onNavigate: (step: BoothStep) => void;
	readonly onOpenCamera: () => void;
	readonly onOpenPrivacy: () => void;
}

const WORKFLOW_STEPS: readonly {
	readonly id: Exclude<BoothStep, "hero">;
	readonly number: string;
	readonly label: string;
}[] = [
	{ id: "capture", number: "01", label: "Capture" },
	{ id: "studio", number: "02", label: "Studio" },
];

const FLOAT_SCROLL_THRESHOLD = 180;

type OpenMenu = "docked" | "floating" | null;
type ActiveSection = "" | "formats" | "stickers";

function getScrollBehavior(): ScrollBehavior {
	if (typeof window === "undefined") return "auto";
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export const BoothHeader = memo(function BoothHeader({
	step,
	canEnterStudio,
	onNavigate,
	onOpenCamera,
	onOpenPrivacy,
}: BoothHeaderProps) {
	const [isFloating, setIsFloating] = useState(false);
	const [activeSection, setActiveSection] = useState<ActiveSection>("");
	const [openMenu, setOpenMenu] = useState<OpenMenu>(null);

	useEffect(() => {
		if (step !== "hero") return;

		const handleScroll = () => {
			const shouldFloat = window.scrollY > FLOAT_SCROLL_THRESHOLD;
			setIsFloating(shouldFloat);
			setOpenMenu((prev) => (prev === (shouldFloat ? "docked" : "floating") ? null : prev));

			const focalLine = window.innerHeight * 0.42;
			const stickersEl = document.getElementById("stickers");
			const formatsEl = document.getElementById("formats");
			if (stickersEl && stickersEl.getBoundingClientRect().top <= focalLine) {
				setActiveSection("stickers");
			} else if (formatsEl && formatsEl.getBoundingClientRect().top <= focalLine) {
				setActiveSection("formats");
			} else {
				setActiveSection("");
			}
		};

		window.addEventListener("scroll", handleScroll, { passive: true });
		handleScroll();
		return () => window.removeEventListener("scroll", handleScroll);
	}, [step]);

	useEffect(() => {
		if (!openMenu) return;
		const startY = window.scrollY;

		const closeOnScroll = () => {
			if (Math.abs(window.scrollY - startY) > 16) {
				setOpenMenu(null);
			}
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setOpenMenu(null);
			}
		};

		window.addEventListener("scroll", closeOnScroll, { passive: true });
		window.addEventListener("keydown", closeOnEscape);
		return () => {
			window.removeEventListener("scroll", closeOnScroll);
			window.removeEventListener("keydown", closeOnEscape);
		};
	}, [openMenu]);

	const handleBrandTop = useCallback(() => {
		setOpenMenu(null);
		if (step === "hero") {
			window.scrollTo({ top: 0, behavior: getScrollBehavior() });
			if (window.location.hash) {
				window.history.replaceState(null, "", window.location.pathname + window.location.search);
			}
		} else {
			onNavigate("hero");
		}
	}, [onNavigate, step]);

	const handleScrollToSection = useCallback(
		(event: React.MouseEvent<HTMLAnchorElement>, sectionId: "formats" | "stickers") => {
			const target = document.getElementById(sectionId);
			if (!target) return;
			event.preventDefault();
			setOpenMenu(null);
			setActiveSection(sectionId);
			target.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
			const hash = `#${sectionId}`;
			if (window.location.hash !== hash) {
				window.history.replaceState(null, "", hash);
			}
		},
		[],
	);

	// Capture & Studio steps: sleek, compact sticky header with 01 Capture / 02 Studio stepper
	if (step !== "hero") {
		return (
			<header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
				<div
					aria-hidden="true"
					className="h-px w-full bg-linear-to-r from-transparent via-primary/65 to-transparent"
				/>
				<div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
					<button
						type="button"
						onClick={handleBrandTop}
						aria-label="Return to DOOMBOOTH home"
						className="booth-tactile shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						<BrandLogo size="sm" />
					</button>

					<nav aria-label="Booth steps" className="flex shrink-0 items-center gap-1.5 sm:gap-4">
						{WORKFLOW_STEPS.map((workflowStep, index) => {
							const isActive = step === workflowStep.id;
							const isDisabled = workflowStep.id === "studio" && !canEnterStudio;
							return (
								<Fragment key={workflowStep.id}>
									{index > 0 ? (
										<span
											aria-hidden="true"
											className="font-mono text-[11px] text-border sm:text-xs"
										>
											/
										</span>
									) : null}
									<button
										type="button"
										disabled={isDisabled}
										aria-current={isActive ? "step" : undefined}
										onClick={() => onNavigate(workflowStep.id)}
										className={cn(
											"booth-tactile inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 font-mono text-[11px] tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 sm:gap-2 sm:text-xs sm:tracking-widest",
											isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
										)}
									>
										<span
											aria-hidden="true"
											className={cn(
												"size-1.5 shrink-0 rounded-full transition-colors",
												isActive ? "bg-accent-glow" : "bg-border",
											)}
										/>
										<span className="hidden text-accent-silver/70 sm:inline">
											{workflowStep.number}
										</span>
										<span>{workflowStep.label}</span>
									</button>
								</Fragment>
							);
						})}
					</nav>
				</div>
			</header>
		);
	}

	const isDockedMenuOpen = openMenu === "docked";
	const isFloatingMenuOpen = openMenu === "floating" && isFloating;

	return (
		<>
			{/* Tap-outside backdrop for mobile dropdown menus */}
			{openMenu ? (
				<div
					aria-hidden="true"
					onClick={() => setOpenMenu(null)}
					className="fixed inset-0 z-40 bg-black/50 md:hidden"
				/>
			) : null}

			{/* Docked transparent header overlaying top of full-bleed Hero */}
			<header
				className={cn(
					"booth-capsule-motion absolute inset-x-0 top-0 z-40",
					isFloating ? "pointer-events-none opacity-0" : "opacity-100",
				)}
			>
				<div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-18 sm:px-6">
					<button
						type="button"
						onClick={handleBrandTop}
						aria-label="DOOMBOOTH — Scroll to top"
						className="booth-tactile shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						<BrandLogo size="sm" />
					</button>

					<div className="relative flex items-center gap-2 sm:gap-5">
						<nav aria-label="Primary navigation" className="hidden items-center gap-5 md:flex">
							<a
								href="#formats"
								onClick={(event) => handleScrollToSection(event, "formats")}
								className="text-xs font-medium tracking-wide text-accent-silver/85 transition-colors hover:text-foreground"
							>
								Formats
							</a>
							<a
								href="#stickers"
								onClick={(event) => handleScrollToSection(event, "stickers")}
								className="text-xs font-medium tracking-wide text-accent-silver/85 transition-colors hover:text-foreground"
							>
								Stickers
							</a>
							<button
								type="button"
								onClick={onOpenPrivacy}
								className="text-xs font-medium tracking-wide text-accent-silver/85 transition-colors hover:text-foreground"
							>
								Privacy
							</button>
						</nav>

						{/* Compact mobile dropdown trigger (replaces heavy Sheet on Landing) */}
						<button
							type="button"
							onClick={() => setOpenMenu((prev) => (prev === "docked" ? null : "docked"))}
							aria-expanded={isDockedMenuOpen}
							aria-controls="docked-mobile-nav"
							aria-label="Toggle navigation menu"
							className={cn(
								"booth-tactile inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-medium md:hidden",
								isDockedMenuOpen
									? "border-white/15 bg-surface-elevated text-foreground"
									: "border-border/75 bg-background/70 text-accent-silver backdrop-blur-md hover:text-foreground",
							)}
						>
							<span>Menu</span>
							<ChevronDownIcon
								aria-hidden="true"
								className={cn(
									"size-3.5 transition-transform duration-150",
									isDockedMenuOpen && "rotate-180",
								)}
							/>
						</button>

						<Button
							size="sm"
							onClick={onOpenCamera}
							className="booth-tactile rounded-full px-3.5 text-xs font-semibold"
						>
							<CameraIcon data-icon="inline-start" aria-hidden="true" />
							<span>Open Camera</span>
						</Button>

						{/* Docked Mobile Dropdown Panel */}
						{isDockedMenuOpen ? (
							<div
								id="docked-mobile-nav"
								className="absolute top-full right-0 z-50 mt-2 w-48 rounded-2xl border border-border/80 bg-card/95 p-1.5 shadow-2xl backdrop-blur-xl md:hidden"
							>
								<a
									href="#formats"
									onClick={(event) => handleScrollToSection(event, "formats")}
									className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-accent-silver transition-colors hover:bg-surface-elevated hover:text-foreground"
								>
									<LayoutGridIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
									Formats
								</a>
								<a
									href="#stickers"
									onClick={(event) => handleScrollToSection(event, "stickers")}
									className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-accent-silver transition-colors hover:bg-surface-elevated hover:text-foreground"
								>
									<SparklesIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
									Stickers
								</a>
								<button
									type="button"
									onClick={() => {
										setOpenMenu(null);
										onOpenPrivacy();
									}}
									className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-accent-silver transition-colors hover:bg-surface-elevated hover:text-foreground"
								>
									<ShieldCheckIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
									Privacy
								</button>
							</div>
						) : null}
					</div>
				</div>
			</header>

			{/* Floating Frosted Glass Capsule (morphs in smoothly on scroll, nmrisrl-v4 / threadfx style) */}
			<div
				aria-hidden={!isFloating}
				className={cn(
					"booth-capsule-motion fixed inset-x-0 top-3.5 z-50 flex flex-col items-center px-3 sm:top-5",
					isFloating
						? "pointer-events-auto translate-y-0 opacity-100"
						: "pointer-events-none -translate-y-4 opacity-0",
				)}
			>
				<div className="relative flex items-center gap-1.5 rounded-full border border-white/12 bg-background/85 p-1.5 pl-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:gap-2 sm:pl-4">
					<button
						type="button"
						tabIndex={isFloating ? 0 : -1}
						onClick={handleBrandTop}
						aria-label="DOOMBOOTH — Return to top"
						className="booth-tactile rounded-full px-1 py-0.5 font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						DOOM<span className="text-primary">BOOTH</span>
					</button>

					<span aria-hidden="true" className="h-3.5 w-px bg-border/80" />

					{/* Desktop inline capsule links */}
					<nav aria-label="Floating navigation" className="hidden items-center gap-0.5 sm:flex">
						<a
							href="#formats"
							tabIndex={isFloating ? 0 : -1}
							aria-current={activeSection === "formats" ? "location" : undefined}
							onClick={(event) => handleScrollToSection(event, "formats")}
							className={cn(
								"rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
								activeSection === "formats"
									? "border border-white/15 bg-surface-elevated text-foreground"
									: "border border-transparent text-muted-foreground hover:text-foreground",
							)}
						>
							Formats
						</a>
						<a
							href="#stickers"
							tabIndex={isFloating ? 0 : -1}
							aria-current={activeSection === "stickers" ? "location" : undefined}
							onClick={(event) => handleScrollToSection(event, "stickers")}
							className={cn(
								"rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
								activeSection === "stickers"
									? "border border-white/15 bg-surface-elevated text-foreground"
									: "border border-transparent text-muted-foreground hover:text-foreground",
							)}
						>
							Stickers
						</a>
						<button
							type="button"
							tabIndex={isFloating ? 0 : -1}
							onClick={onOpenPrivacy}
							className="rounded-full border border-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
						>
							Privacy
						</button>
					</nav>

					{/* Mobile capsule section pill trigger */}
					<button
						type="button"
						tabIndex={isFloating ? 0 : -1}
						onClick={() => setOpenMenu((prev) => (prev === "floating" ? null : "floating"))}
						aria-expanded={isFloatingMenuOpen}
						aria-controls="floating-mobile-nav"
						aria-label="Toggle floating navigation menu"
						className={cn(
							"booth-tactile inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-medium sm:hidden",
							isFloatingMenuOpen
								? "border-white/15 bg-surface-elevated text-foreground"
								: "border-transparent bg-surface/80 text-muted-foreground hover:text-foreground",
						)}
					>
						<span>
							{activeSection === "stickers"
								? "Stickers"
								: activeSection === "formats"
									? "Formats"
									: "Menu"}
						</span>
						<ChevronDownIcon
							aria-hidden="true"
							className={cn(
								"size-3 transition-transform duration-150",
								isFloatingMenuOpen && "rotate-180",
							)}
						/>
					</button>

					<Button
						size="sm"
						tabIndex={isFloating ? 0 : -1}
						onClick={onOpenCamera}
						className="booth-tactile h-7 rounded-full px-3 text-xs font-semibold"
					>
						<CameraIcon data-icon="inline-start" aria-hidden="true" />
						<span className="hidden sm:inline">Open Camera</span>
						<span className="sm:hidden">Camera</span>
					</Button>

					{/* Floating Mobile Dropdown Panel */}
					{isFloatingMenuOpen ? (
						<div
							id="floating-mobile-nav"
							className="absolute top-full left-1/2 z-50 mt-2 w-48 -translate-x-1/2 rounded-2xl border border-border/80 bg-card/95 p-1.5 shadow-2xl backdrop-blur-xl sm:hidden"
						>
							<a
								href="#formats"
								onClick={(event) => handleScrollToSection(event, "formats")}
								className={cn(
									"flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
									activeSection === "formats"
										? "bg-surface-elevated text-foreground"
										: "text-accent-silver hover:bg-surface-elevated hover:text-foreground",
								)}
							>
								<LayoutGridIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
								Formats
							</a>
							<a
								href="#stickers"
								onClick={(event) => handleScrollToSection(event, "stickers")}
								className={cn(
									"flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
									activeSection === "stickers"
										? "bg-surface-elevated text-foreground"
										: "text-accent-silver hover:bg-surface-elevated hover:text-foreground",
								)}
							>
								<SparklesIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
								Stickers
							</a>
							<button
								type="button"
								onClick={() => {
									setOpenMenu(null);
									onOpenPrivacy();
								}}
								className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-accent-silver transition-colors hover:bg-surface-elevated hover:text-foreground"
							>
								<ShieldCheckIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
								Privacy
							</button>
						</div>
					) : null}
				</div>
			</div>
		</>
	);
});
