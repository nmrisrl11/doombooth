import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { ASSET_VERSIONS } from "../src/lib/asset-versions.ts";

const R2_TIERS = ["frames", "stickers", "suits"] as const;
const HERO_LCP_ASSET_KEY = "frames/doom-sovereign-backdrop.webp";

const OFFLINE_ENTRIES = [
	"/src/components/capture/capture-view.tsx",
	"/src/components/studio/studio-view.tsx",
];

const LOCAL_INSTALL_FILES = [
	"/site.webmanifest",
	"/favicon.svg",
	"/icons/icon-192.png",
	"/images/hero-backdrop.webp",
	"/images/sample-portrait.webp",
];

function normalizeOrigin(rawUrl: string | undefined): string {
	const trimmed = (rawUrl ?? "").trim();
	if (!trimmed) return "";
	try {
		return new URL(trimmed).origin;
	} catch {
		return "";
	}
}

export function offlineBuild(): Plugin {
	let r2Origin = "";

	return {
		name: "doombooth-offline",
		apply: "build",
		configResolved(config) {
			r2Origin = normalizeOrigin(config.env?.VITE_R2_ASSETS_URL);
		},
		transformIndexHtml: {
			order: "post",
			handler(html, { path }) {
				if (path !== "/index.html") return;
				const tags: Array<{
					tag: string;
					attrs: Record<string, string>;
					injectTo: "head";
				}> = [];

				if (r2Origin && !html.includes(`href="${r2Origin}"`)) {
					tags.push({
						tag: "link",
						attrs: {
							rel: "preconnect",
							href: r2Origin,
							crossorigin: "",
						},
						injectTo: "head",
					});
				}

				const lcpVersion = ASSET_VERSIONS[HERO_LCP_ASSET_KEY];
				const lcpBase = r2Origin
					? `${r2Origin}/${HERO_LCP_ASSET_KEY}`
					: `/images/${HERO_LCP_ASSET_KEY}`;
				const lcpHref = lcpVersion ? `${lcpBase}?v=${encodeURIComponent(lcpVersion)}` : lcpBase;
				if (!html.includes(`href="${lcpHref}"`)) {
					tags.push({
						tag: "link",
						attrs: {
							rel: "preload",
							as: "image",
							href: lcpHref,
							crossorigin: "",
							fetchpriority: "high",
						},
						injectTo: "head",
					});
				}

				return tags.length > 0 ? tags : undefined;
			},
		},
		writeBundle: {
			order: "post",
			handler({ dir }, bundle) {
				if (!dir) this.error("Offline DoomBooth needs a build output directory.");

				// When R2 is configured, strip local fallback copies of R2-managed tiers from dist/
				// so local builds and `vercel --prebuilt` never bundle R2 assets.
				if (r2Origin) {
					for (const tier of R2_TIERS) {
						rmSync(join(dir, "images", tier), { recursive: true, force: true });
					}
				}

				const shell = readFileSync(join(dir, "index.html"), "utf8");
				const assetsDir = join(dir, "assets");
				const assets = existsSync(assetsDir)
					? readdirSync(assetsDir)
							.sort()
							.map((file) => `/assets/${file}`)
					: [];

				const core = new Set(
					Array.from(shell.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/gu), ([, path]) => path),
				);

				const visited = new Set<string>();
				const visit = (file: string) => {
					if (visited.has(file)) return;
					visited.add(file);
					const chunk = bundle[file];
					if (chunk?.type !== "chunk") return;
					core.add(`/${file}`);
					for (const css of chunk.viteMetadata?.importedCss ?? []) core.add(`/${css}`);
					for (const imported of chunk.imports) visit(imported);
					for (const dynamicImported of chunk.dynamicImports) visit(dynamicImported);
				};

				for (const entry of OFFLINE_ENTRIES) {
					const chunk = Object.values(bundle).find(
						(output) =>
							output.type === "chunk" &&
							output.facadeModuleId?.replaceAll("\\", "/").endsWith(entry),
					);
					if (chunk) visit(chunk.fileName);
				}

				const existingInstallFiles = LOCAL_INSTALL_FILES.filter((path) =>
					existsSync(join(dir, path.slice(1))),
				);

				// Precache app shell chunks, primary Latin @fontsource-variable .woff2 fonts,
				// local landing images, and core install icon (~600 KB leaner per new visitor;
				// non-Latin font subsets & larger icons still cache on-demand in runtimeCacheName).
				const precache = [
					...new Set([
						...core,
						...assets.filter((path) => path.endsWith(".woff2") && path.includes("-latin-wght-")),
						...existingInstallFiles,
					]),
				].sort();

				const worker = readFileSync(new URL("./offline-worker.js", import.meta.url), "utf8");
				const version = createHash("sha256")
					.update(worker)
					.update(shell)
					.update(JSON.stringify({ assets, precache, r2Origin }));
				for (const path of existingInstallFiles) {
					version.update(readFileSync(join(dir, path.slice(1))));
				}

				const settings = {
					version: version.digest("hex").slice(0, 16),
					shell,
					assets,
					precache,
					r2Origin,
				};

				writeFileSync(
					join(dir, "sw.js"),
					`const offlineBuild = ${JSON.stringify(settings)};\n${worker}`,
				);
			},
		},
	};
}
