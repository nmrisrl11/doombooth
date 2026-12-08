import type { CaptureInputMode } from "@/components/capture/capture-view";
import { LandingPage } from "@/components/landing/landing-page";
import { BoothFooter } from "@/components/layout/booth-footer";
import { BoothHeader } from "@/components/layout/booth-header";
import { PrivacyDialog } from "@/components/layout/privacy-dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useBoothStore } from "@/store/booth-store";
import type { BoothStep, LayoutId } from "@/themes/types";
import { SparklesIcon } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";

const LazyCaptureView = lazy(() =>
	import("@/components/capture/capture-view").then((mod) => ({ default: mod.CaptureView })),
);

const LazyStudioView = lazy(() =>
	import("@/components/studio/studio-view").then((mod) => ({ default: mod.StudioView })),
);

function ViewFallback({ label }: { readonly label: string }) {
	return (
		<div className="flex flex-1 items-center justify-center px-4 py-20">
			<div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-mono text-xs text-accent-silver">
				<SparklesIcon aria-hidden="true" className="size-3.5 animate-pulse text-accent-glow" />
				<span>{label}</span>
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
	const setLayoutId = useBoothStore((state) => state.setLayoutId);

	const [captureMode, setCaptureMode] = useState<CaptureInputMode>("camera");
	const [privacyOpen, setPrivacyOpen] = useState(false);

	// Always start each view at the top of the viewport and clear stale section hashes.
	useEffect(() => {
		window.scrollTo({ top: 0, left: 0, behavior: "instant" });
		if (step !== "hero" && window.location.hash) {
			window.history.replaceState(null, "", window.location.pathname + window.location.search);
		}
	}, [step]);

	const handleOpenCamera = useCallback(() => {
		setCaptureMode("camera");
		setStep("capture");
	}, [setStep]);

	const handleOpenUpload = useCallback(() => {
		setCaptureMode("upload");
		setStep("capture");
	}, [setStep]);

	const handleSelectFormat = useCallback(
		(layoutId: LayoutId) => {
			setLayoutId(layoutId);
			setCaptureMode("camera");
			setStep("capture");
		},
		[setLayoutId, setStep],
	);

	const handleNavigate = useCallback(
		(nextStep: BoothStep) => {
			if (nextStep === "studio" && !canEnterStudio) return;
			setStep(nextStep);
		},
		[canEnterStudio, setStep],
	);

	const handleOpenPrivacy = useCallback(() => {
		setPrivacyOpen(true);
	}, []);

	return (
		<TooltipProvider delayDuration={250}>
			<div className="relative flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
				<BoothHeader
					step={step}
					canEnterStudio={canEnterStudio}
					onNavigate={handleNavigate}
					onOpenCamera={handleOpenCamera}
					onOpenUpload={handleOpenUpload}
					onOpenPrivacy={handleOpenPrivacy}
				/>

				<main className="relative z-10 flex flex-1 flex-col">
					{step === "hero" ? (
						<LandingPage
							onOpenCamera={handleOpenCamera}
							onOpenUpload={handleOpenUpload}
							onSelectFormat={handleSelectFormat}
						/>
					) : step === "capture" ? (
						<Suspense fallback={<ViewFallback label="Initializing booth..." />}>
							<LazyCaptureView key={captureMode} initialMode={captureMode} />
						</Suspense>
					) : (
						<Suspense fallback={<ViewFallback label="Loading studio..." />}>
							<LazyStudioView />
						</Suspense>
					)}
				</main>

				<BoothFooter
					onOpenCamera={handleOpenCamera}
					onOpenUpload={handleOpenUpload}
					onOpenPrivacy={handleOpenPrivacy}
				/>

				<PrivacyDialog open={privacyOpen} onOpenChange={setPrivacyOpen} />
			</div>
		</TooltipProvider>
	);
}
