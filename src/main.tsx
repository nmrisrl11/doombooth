import "@fontsource-variable/cinzel";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/oswald";
import "@fontsource-variable/plus-jakarta-sans";
import { Analytics } from "@vercel/analytics/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/App";
import { registerOfflineApp } from "@/lib/offline-app";
import "./index.css";

registerOfflineApp();

const rootElement = document.getElementById("root");

if (!rootElement) {
	throw new Error("Root element #root not found");
}

createRoot(rootElement).render(
	<StrictMode>
		<App />
		<Analytics />
	</StrictMode>,
);
