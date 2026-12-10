import { lazy, Suspense, useCallback, useState } from "react";
import type { CaptureInputMode } from "@/components/capture/capture-view";
import { LandingPage } from "@/components/landing/landing-page";
import { BoothFooter } from "@/components/layout/booth-footer";
import { BoothHeader } from "@/components/layout/booth-header";
import { PrivacyDialog } from "@/components/layout/privacy-dialog";
import { ViewFallback } from "@/components/layout/view-fallback";
import { AppErrorBoundary, NotFoundView } from "@/components/states";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useHistoryRouting } from "@/hooks/use-history-routing";
import { useBoothStore } from "@/store/booth-store";
import type { BoothStep, LayoutId } from "@/themes/types";

const LazyCaptureView = lazy(() =>
	import("@/components/capture/capture-view").then((mod) => ({ default: mod.CaptureView })),
);

const LazyStudioView = lazy(() =>
	import("@/components/studio/studio-view").then((mod) => ({ default: mod.StudioView })),
);

export function App() {
	const step = useBoothStore((state) => state.step);
	const canEnterStudio = useBoothStore(
		(state) => state.slots.length > 0 && state.slots.every(Boolean),
	);
	const setStep = useBoothStore((state) => state.setStep);
	const setLayoutId = useBoothStore((state) => state.setLayoutId);

	const [captureMode, setCaptureMode] = useState<CaptureInputMode>("camera");
	const [privacyOpen, setPrivacyOpen] = useState(false);

	useHistoryRouting({ step, canEnterStudio, setStep });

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

	const handleReturnHome = useCallback(() => {
		setStep("hero");
	}, [setStep]);

	return (
		<TooltipProvider delayDuration={250}>
			<div className="relative flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
				<a
					href="#main-content"
					title="Skip navigation and jump to main content"
					className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:border focus:border-primary focus:bg-background focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-foreground focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-ring"
				>
					Skip to main content
				</a>

				<BoothHeader
					step={step}
					canEnterStudio={canEnterStudio}
					onNavigate={handleNavigate}
					onOpenCamera={handleOpenCamera}
					onOpenPrivacy={handleOpenPrivacy}
				/>

				<main
					id="main-content"
					tabIndex={-1}
					className="relative z-10 flex flex-1 flex-col focus:outline-none"
				>
					<AppErrorBoundary key={step} onNavigateHome={handleReturnHome}>
						{step === "hero" ? (
							<LandingPage
								onOpenCamera={handleOpenCamera}
								onOpenUpload={handleOpenUpload}
								onSelectFormat={handleSelectFormat}
							/>
						) : step === "capture" ? (
							<Suspense fallback={<ViewFallback variant="capture" />}>
								<LazyCaptureView key={captureMode} initialMode={captureMode} />
							</Suspense>
						) : step === "studio" ? (
							<Suspense fallback={<ViewFallback variant="studio" />}>
								<LazyStudioView />
							</Suspense>
						) : (
							<NotFoundView onOpenCamera={handleOpenCamera} onReturnHome={handleReturnHome} />
						)}
					</AppErrorBoundary>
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
