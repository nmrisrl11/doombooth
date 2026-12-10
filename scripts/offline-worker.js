/* global offlineBuild */

const { version, shell, assets, precache, r2Origin } = offlineBuild;
const cachePrefix = "doombooth-offline-";
const cacheName = cachePrefix + version;
const runtimeCacheName = "doombooth-on-demand-assets";
const r2CacheName = "doombooth-r2-assets";
const corePaths = new Set(precache);
const cacheable = new Set([...assets, ...precache]);

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches.open(cacheName).then((cache) =>
			cache.addAll(
				precache.map(
					(path) =>
						new Request(path, {
							cache: path.startsWith("/assets/") ? "default" : "reload",
						}),
				),
			),
		),
	);
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			const names = await caches.keys();
			await Promise.all(
				names
					.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
					.map((name) => caches.delete(name)),
			);
			if (names.includes(runtimeCacheName)) {
				const onDemand = await caches.open(runtimeCacheName);
				const requests = await onDemand.keys();
				await Promise.all(
					requests
						.filter(({ url }) => !cacheable.has(new URL(url).pathname))
						.map((request) => onDemand.delete(request)),
				);
			}
			await self.clients.claim();
		})(),
	);
});

async function serveLocalAsset(event, path) {
	const request = event.request;
	let cache;
	try {
		cache = await caches.open(corePaths.has(path) ? cacheName : runtimeCacheName);
		const cached = await cache.match(request.url, { ignoreVary: true });
		if (cached) return cached;
	} catch {
		// Storage failures must still allow requests to reach the network.
	}
	const response = await fetch(request);
	if (cache && response.status === 200 && !response.redirected) {
		event.waitUntil(cache.put(request, response.clone()).catch(() => undefined));
	}
	return response;
}

async function serveR2Asset(event) {
	const request = event.request;
	let cache;
	try {
		cache = await caches.open(r2CacheName);
		const cached = await cache.match(request.url);
		if (cached) return cached;
	} catch {
		// Fall through to network when Cache Storage is unavailable.
	}
	const response = await fetch(request);
	// Only cache valid CORS responses so Canvas 2D export never receives an opaque/tainted image.
	if (cache && response.status === 200 && response.type === "cors" && !response.redirected) {
		event.waitUntil(cache.put(request.url, response.clone()).catch(() => undefined));
	}
	return response;
}

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET" || request.headers.has("Range")) return;

	const url = new URL(request.url);

	if (r2Origin && url.origin === r2Origin) {
		event.respondWith(serveR2Asset(event));
		return;
	}

	if (url.origin !== self.location.origin) return;

	if (request.mode === "navigate") {
		event.respondWith(
			new Response(shell, {
				headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
			}),
		);
		return;
	}

	if (
		cacheable.has(url.pathname) ||
		url.pathname.startsWith("/images/frames/") ||
		url.pathname.startsWith("/images/stickers/") ||
		url.pathname.startsWith("/images/suits/")
	) {
		event.respondWith(serveLocalAsset(event, url.pathname));
	}
});
