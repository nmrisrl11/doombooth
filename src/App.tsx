import { ArrowLeftIcon, SparklesIcon } from "lucide-react";
import { lazy, Suspense, useCallback, useState } from "react";
import type { CaptureInputMode } from "@/components/capture/capture-view";
import { HeroSection } from "@/components/hero/hero-section";
import { BoothFooter } from "@/components/layout/booth-footer";
import { BoothHeader } from "@/components/layout/booth-header";
import { Button } from "@/components/ui/button";
import { useBoothStore } from "@/store/booth-store";
import type { BoothStep } from "@/themes/types";

const LazyCaptureView = lazy(() =>
	import("@/components/capture/capture-view").then((mod) => ({ default: mod.CaptureView })),
);

function ViewFallback() {
	return (
		<div className="flex flex-1 items-center justify-center px-4 py-20">
			<div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-mono text-xs text-accent-silver">
				<SparklesIcon aria-hidden="true" className="size-3.5 animate-pulse text-accent-glow" />
				<span>Initializing booth...</span>
			</div>
		</div>
	);
}

export function App() {
	const step = useBoothStore((state) => state.step);
	const canEnterStudio = useBoothStore(
		(state) => state.slots.length > 0 && state.slots.every(Boolean),
	);
	const setStep = useBoothStore((state) => state.setStep);

	const [captureMode, setCaptureMode] = useState<CaptureInputMode>("camera");

	const handleOpenCamera = useCallback(() => {
		setCaptureMode("camera");
		setStep("capture");
	}, [setStep]);

	const handleOpenUpload = useCallback(() => {
		setCaptureMode("upload");
		setStep("capture");
	}, [setStep]);

	const handleNavigate = useCallback(
		(nextStep: BoothStep) => {
			if (nextStep === "studio" && !canEnterStudio) return;
			setStep(nextStep);
		},
		[canEnterStudio, setStep],
	);

	return (
		<div className="relative flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
			<div
				aria-hidden="true"
				className="booth-stage-glow pointer-events-none absolute inset-x-0 top-0 h-96"
			/>

			<BoothHeader step={step} canEnterStudio={canEnterStudio} onNavigate={handleNavigate} />

			<main className="relative z-10 flex flex-1 flex-col">
				{step === "hero" ? (
					<HeroSection onOpenCamera={handleOpenCamera} onOpenUpload={handleOpenUpload} />
				) : step === "capture" ? (
					<Suspense fallback={<ViewFallback />}>
						<LazyCaptureView key={captureMode} initialMode={captureMode} />
					</Suspense>
				) : (
					<section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
						<span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-accent-glow">
							STEP 2 // STUDIO READY
						</span>
						<h1 className="font-display text-3xl font-extrabold text-foreground">
							Photos locked in.
						</h1>
						<p className="max-w-md text-sm text-muted-foreground">
							Studio customization (frames, filters, interactive SVG stickers, and PNG/Web Share
							export) arrives in Phase 4.
						</p>
						<Button
							variant="outline"
							onClick={() => setStep("capture")}
							className="booth-tactile mt-2"
						>
							<ArrowLeftIcon aria-hidden="true" />
							Back to Capture
						</Button>
					</section>
				)}
			</main>

			<BoothFooter />
		</div>
	);
}
