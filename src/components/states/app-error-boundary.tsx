import { RefreshCwIcon } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "@/components/states/error-state";

interface AppErrorBoundaryProps {
	readonly children: ReactNode;
	readonly onNavigateHome?: () => void;
}

interface AppErrorBoundaryState {
	readonly error: Error | null;
}

function isChunkLoadError(error: Error): boolean {
	const message = error.message.toLowerCase();
	return (
		error.name === "ChunkLoadError" ||
		message.includes("failed to fetch dynamically imported module") ||
		message.includes("importing a module script failed") ||
		message.includes("loading chunk")
	);
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
	override state: AppErrorBoundaryState = { error: null };

	static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
		return { error };
	}

	override componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
		// Error is captured in state and displayed in the dedicated ErrorState UI.
	}

	private readonly handleRetry = () => {
		this.setState({ error: null });
	};

	private readonly handleReload = () => {
		window.location.reload();
	};

	private readonly handleReturnHome = () => {
		this.setState({ error: null });
		this.props.onNavigateHome?.();
	};

	override render(): ReactNode {
		const { error } = this.state;
		if (!error) {
			return this.props.children;
		}

		const isChunkError = isChunkLoadError(error);

		return (
			<ErrorState
				variant="page"
				headingLevel="h1"
				headingId="app-error-heading"
				caption={isChunkError ? "Fresh Issue" : "Plot Twist"}
				title={isChunkError ? "Quick Refresh Needed" : "Something Snapped"}
				description={
					isChunkError
						? "A fresh update just landed for the booth. Hit refresh and jump right back in."
						: "A glitch knocked the booth off balance. Your photos are still safe on your device — give it another shot."
				}
				primaryAction={
					isChunkError
						? {
								label: "Refresh Booth",
								onClick: this.handleReload,
								icon: <RefreshCwIcon data-icon="inline-start" aria-hidden="true" />,
							}
						: {
								label: "Try Again",
								onClick: this.handleRetry,
								icon: <RefreshCwIcon data-icon="inline-start" aria-hidden="true" />,
							}
				}
				secondaryAction={
					this.props.onNavigateHome
						? {
								label: "Back to Home",
								onClick: this.handleReturnHome,
							}
						: {
								label: "Refresh Page",
								onClick: this.handleReload,
							}
				}
			/>
		);
	}
}
