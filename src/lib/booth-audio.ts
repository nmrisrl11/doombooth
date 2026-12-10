export const SFX_MUTE_STORAGE_KEY = "doombooth:sfx-muted";

interface AudioWindow extends Window {
	readonly AudioContext?: typeof AudioContext;
	readonly webkitAudioContext?: typeof AudioContext;
}

let sharedAudioContext: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let cachedNoiseSampleRate = 0;

function getAudioContextConstructor(): typeof AudioContext | null {
	if (typeof window === "undefined") return null;
	const audioWindow = window as AudioWindow;
	return audioWindow.AudioContext ?? audioWindow.webkitAudioContext ?? null;
}

function getOrCreateAudioContext(): AudioContext | null {
	if (sharedAudioContext && sharedAudioContext.state !== "closed") {
		return sharedAudioContext;
	}
	const AudioCtx = getAudioContextConstructor();
	if (!AudioCtx) return null;
	try {
		sharedAudioContext = new AudioCtx();
		return sharedAudioContext;
	} catch {
		return null;
	}
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
	if (cachedNoiseBuffer && cachedNoiseSampleRate === ctx.sampleRate) {
		return cachedNoiseBuffer;
	}
	const length = Math.max(1, Math.floor(ctx.sampleRate * 0.06));
	const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
	const channel = buffer.getChannelData(0);
	for (let i = 0; i < length; i++) {
		channel[i] = Math.random() * 2 - 1;
	}
	cachedNoiseBuffer = buffer;
	cachedNoiseSampleRate = ctx.sampleRate;
	return buffer;
}

/**
 * Reads the persisted mute preference from `localStorage`.
 * Defaults to `false` (sound enabled) when unset or unavailable.
 */
export function readSfxMutedPreference(): boolean {
	if (typeof window === "undefined") return false;
	try {
		return window.localStorage.getItem(SFX_MUTE_STORAGE_KEY) === "true";
	} catch {
		return false;
	}
}

/**
 * Persists the user's mute preference in `localStorage`.
 */
export function writeSfxMutedPreference(muted: boolean): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(SFX_MUTE_STORAGE_KEY, muted ? "true" : "false");
	} catch {
		// Ignore storage quota or private-mode restrictions.
	}
}

/**
 * Synchronously unlocks/resumes the shared `AudioContext` inside a user gesture
 * (required on iOS Safari and mobile Chrome before timed audio playback).
 */
export function unlockBoothAudio(): void {
	const ctx = getOrCreateAudioContext();
	if (!ctx) return;
	if (ctx.state === "suspended") {
		void ctx.resume().catch(() => {
			// Ignore autoplay rejection if invoked outside a user gesture.
		});
	}
}

/**
 * Plays a crisp, restrained studio countdown tick.
 * Uses a slightly higher pitch on the final `1` second beat.
 */
export function playCountdownTick(secondsRemaining: number): void {
	const ctx = getOrCreateAudioContext();
	if (!ctx) return;
	if (ctx.state === "suspended") {
		void ctx.resume().catch(() => {});
	}

	try {
		const now = ctx.currentTime;
		const isFinalTick = secondsRemaining <= 1;
		const frequency = isFinalTick ? 880 : 660;
		const peakGain = isFinalTick ? 0.16 : 0.13;

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = "triangle";
		osc.frequency.setValueAtTime(frequency, now);

		gain.gain.setValueAtTime(0.0001, now);
		gain.gain.linearRampToValueAtTime(peakGain, now + 0.004);
		gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

		osc.connect(gain);
		gain.connect(ctx.destination);

		osc.start(now);
		osc.stop(now + 0.065);
	} catch {
		// Never interrupt capture flow on Web Audio failure.
	}
}

/**
 * Synthesizes a realistic two-stage mechanical camera shutter click
 * (first-curtain crisp transient + second-curtain subtle damped thud).
 */
export function playShutterSound(): void {
	const ctx = getOrCreateAudioContext();
	if (!ctx) return;
	if (ctx.state === "suspended") {
		void ctx.resume().catch(() => {});
	}

	try {
		const now = ctx.currentTime;
		const noiseBuffer = getNoiseBuffer(ctx);

		// Stage 1: Crisp first-curtain filtered noise burst
		const leadNoise = ctx.createBufferSource();
		leadNoise.buffer = noiseBuffer;
		const leadFilter = ctx.createBiquadFilter();
		leadFilter.type = "bandpass";
		leadFilter.frequency.setValueAtTime(2200, now);
		leadFilter.Q.setValueAtTime(1.4, now);
		const leadGain = ctx.createGain();
		leadGain.gain.setValueAtTime(0.0001, now);
		leadGain.gain.linearRampToValueAtTime(0.22, now + 0.002);
		leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

		leadNoise.connect(leadFilter);
		leadFilter.connect(leadGain);
		leadGain.connect(ctx.destination);
		leadNoise.start(now);
		leadNoise.stop(now + 0.036);

		// Stage 1b: Subtle metallic latch transient
		const latchOsc = ctx.createOscillator();
		const latchGain = ctx.createGain();
		latchOsc.type = "sine";
		latchOsc.frequency.setValueAtTime(1600, now);
		latchOsc.frequency.exponentialRampToValueAtTime(520, now + 0.016);
		latchGain.gain.setValueAtTime(0.0001, now);
		latchGain.gain.linearRampToValueAtTime(0.08, now + 0.002);
		latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

		latchOsc.connect(latchGain);
		latchGain.connect(ctx.destination);
		latchOsc.start(now);
		latchOsc.stop(now + 0.022);

		// Stage 2: Second-curtain damped mechanical thud (+32ms)
		const closeAt = now + 0.032;
		const bodyOsc = ctx.createOscillator();
		const bodyGain = ctx.createGain();
		bodyOsc.type = "sine";
		bodyOsc.frequency.setValueAtTime(200, closeAt);
		bodyOsc.frequency.exponentialRampToValueAtTime(78, closeAt + 0.042);
		bodyGain.gain.setValueAtTime(0.0001, closeAt);
		bodyGain.gain.linearRampToValueAtTime(0.15, closeAt + 0.003);
		bodyGain.gain.exponentialRampToValueAtTime(0.0001, closeAt + 0.046);

		bodyOsc.connect(bodyGain);
		bodyGain.connect(ctx.destination);
		bodyOsc.start(closeAt);
		bodyOsc.stop(closeAt + 0.05);

		const tailNoise = ctx.createBufferSource();
		tailNoise.buffer = noiseBuffer;
		const tailFilter = ctx.createBiquadFilter();
		tailFilter.type = "bandpass";
		tailFilter.frequency.setValueAtTime(950, closeAt);
		tailFilter.Q.setValueAtTime(1.1, closeAt);
		const tailGain = ctx.createGain();
		tailGain.gain.setValueAtTime(0.0001, closeAt);
		tailGain.gain.linearRampToValueAtTime(0.1, closeAt + 0.003);
		tailGain.gain.exponentialRampToValueAtTime(0.0001, closeAt + 0.036);

		tailNoise.connect(tailFilter);
		tailFilter.connect(tailGain);
		tailGain.connect(ctx.destination);
		tailNoise.start(closeAt);
		tailNoise.stop(closeAt + 0.04);
	} catch {
		// Never interrupt capture flow on Web Audio failure.
	}
}

/**
 * Resets cached audio nodes for deterministic unit testing.
 */
export function resetBoothAudioForTesting(): void {
	sharedAudioContext = null;
	cachedNoiseBuffer = null;
	cachedNoiseSampleRate = 0;
}
