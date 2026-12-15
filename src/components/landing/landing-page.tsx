import { memo } from "react";
import { FormatsSection } from "@/components/landing/formats-section";
import { HeroSection } from "@/components/landing/hero-section";
import { OpenSourceSection } from "@/components/landing/open-source-section";
import { StickersPlaygroundSection } from "@/components/landing/stickers-playground-section";
import type { LayoutId } from "@/themes/types";

interface LandingPageProps {
	readonly onOpenCamera: () => void;
	readonly onOpenUpload: () => void;
	readonly onSelectFormat: (layoutId: LayoutId) => void;
}

export const LandingPage = memo(function LandingPage({
	onOpenCamera,
	onOpenUpload,
	onSelectFormat,
}: LandingPageProps) {
	return (
		<div className="flex flex-1 flex-col">
			<HeroSection onOpenCamera={onOpenCamera} onOpenUpload={onOpenUpload} />
			<FormatsSection onSelectFormat={onSelectFormat} />
			<StickersPlaygroundSection onOpenCamera={onOpenCamera} />
			<OpenSourceSection />
		</div>
	);
});
