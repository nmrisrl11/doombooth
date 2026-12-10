(() => {
	const root = document.getElementById("root");
	const screen = document.getElementById("startup-screen");
	if (!root || !screen) return;

	const status = screen.querySelector(".startup-status");
	const storageKey = "doombooth:splash-shown:v2";
	const prefersReduced =
		typeof window.matchMedia === "function" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const isLanding = window.location.pathname === "/" || window.location.pathname === "/index.html";

	let seen = false;
	try {
		seen = sessionStorage.getItem(storageKey) === "1";
	} catch {
		// Storage can be disabled. Fall back cleanly.
	}

	const playSnapIntro = isLanding && !seen && !prefersReduced;
	let appMounted = false;
	let snapPeakReached = false;
	let revealTimer = 0;
	let completeTimer = 0;
	let openingTimer = 0;

	function stopWatching() {
		window.clearTimeout(openingTimer);
		window.clearTimeout(revealTimer);
		window.clearTimeout(completeTimer);
		observer.disconnect();
		document.removeEventListener("error", showLoadError, true);
		screen.removeEventListener("pointerdown", handleSkip);
		document.removeEventListener("keydown", handleSkip);
	}

	function finishImmediately() {
		stopWatching();
		screen.dataset.startupComplete = "";
		screen.setAttribute("aria-hidden", "true");
	}

	function triggerReveal() {
		screen.dataset.startupRevealing = "";
		completeTimer = window.setTimeout(finishImmediately, 360);
	}

	function handleSkip(event) {
		if (event.type === "keydown" && event.key !== "Escape") return;
		finishImmediately();
	}

	function showLoadError(event) {
		if (event.target?.tagName !== "SCRIPT") return;
		stopWatching();
		delete screen.dataset.startupRevealing;
		screen.dataset.startup = "failed";
		if (status) {
			status.textContent = "DOOMBOOTH couldn’t load. Reload the page to try again.";
		}
	}

	const observer = new MutationObserver(() => {
		if (!root.hasChildNodes() || root.querySelector(".startup-intro")) return;
		appMounted = true;
		if (!playSnapIntro) {
			finishImmediately();
		} else if (snapPeakReached) {
			triggerReveal();
		}
	});

	if (playSnapIntro) {
		try {
			sessionStorage.setItem(storageKey, "1");
		} catch {
			// Ignore storage errors in private browsing modes.
		}
		screen.addEventListener("pointerdown", handleSkip);
		document.addEventListener("keydown", handleSkip);

		let snapStarted = false;
		const startSnap = () => {
			if (snapStarted || screen.hasAttribute("data-startup-complete")) return;
			snapStarted = true;
			screen.dataset.startup = "snap";

			// Peak of the camera flash (~560ms): reveal landing page underneath the flash.
			revealTimer = window.setTimeout(() => {
				snapPeakReached = true;
				if (appMounted) {
					triggerReveal();
				}
			}, 560);

			// Only show slow-load status text if the app still hasn't mounted well after the snap.
			openingTimer = window.setTimeout(() => {
				if (!appMounted && status) {
					status.textContent = "Opening darkroom…";
				}
			}, 1600);
		};

		// Wait briefly (max 180ms) for preloaded Oswald Variable so DOOMBOOTH never flashes system-ui.
		const fontReady =
			"fonts" in document && typeof document.fonts?.load === "function"
				? document.fonts.load('700 2rem "Oswald Variable"').catch(() => undefined)
				: Promise.resolve();
		const fontTimeout = new Promise((resolve) => window.setTimeout(resolve, 180));
		void Promise.race([fontReady, fontTimeout]).then(startSnap);
	} else {
		openingTimer = window.setTimeout(() => {
			screen.dataset.startup = seen ? "quiet" : "branded";
			if (status) {
				status.textContent = "Opening darkroom…";
			}
		}, 500);
	}

	observer.observe(root, { childList: true });
	document.addEventListener("error", showLoadError, true);
})();
