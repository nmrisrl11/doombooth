import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { htmlInject } from "./scripts/html-inject.ts";
import { offlineBuild } from "./scripts/offline-build.ts";

const posthogDevProxy = {
	"/ph/capture": {
		target: "https://us.i.posthog.com",
		changeOrigin: true,
		rewrite: () => "/i/v0/e/",
	},
};

export default defineConfig({
	plugins: [react(), tailwindcss(), htmlInject(), offlineBuild()],
	server: {
		proxy: posthogDevProxy,
	},
	preview: {
		proxy: posthogDevProxy,
	},
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{
							name: "react",
							test: /[/\\]node_modules[/\\](?:react|react-dom|scheduler)[/\\]/u,
						},
						{
							name: "radix",
							test: /[/\\]node_modules[/\\](?:radix-ui|@radix-ui)[/\\]/u,
						},
						{
							name: "icons",
							test: /[/\\]node_modules[/\\]lucide-react[/\\]/u,
						},
						{
							name: "state",
							test: /[/\\]node_modules[/\\]zustand[/\\]/u,
						},
					],
				},
			},
		},
	},
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
});
