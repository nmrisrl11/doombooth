import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

const STRUCTURED_DATA_URL = new URL("../src/seo/structured-data.json", import.meta.url);
const SPLASH_CONTROLLER_URL = new URL("../src/startup/splash-controller.js", import.meta.url);

/**
 * Injects static JSON-LD structured data into `<head>` and the zero-RTT startup
 * splash controller script into `<body>` during both dev and production builds,
 * keeping `index.html` concise while preserving static HTML output for crawlers.
 */
export function htmlInject(): Plugin {
	return {
		name: "doombooth-html-inject",
		transformIndexHtml() {
			const structuredData = JSON.stringify(JSON.parse(readFileSync(STRUCTURED_DATA_URL, "utf8")));
			const splashScript = readFileSync(SPLASH_CONTROLLER_URL, "utf8").trim();

			return [
				{
					tag: "script",
					attrs: { type: "application/ld+json" },
					children: structuredData,
					injectTo: "head",
				},
				{
					tag: "script",
					children: splashScript,
					injectTo: "body",
				},
			];
		},
	};
}
