import { afterEach, describe, expect, it, vi } from "vitest";
import {
	playCountdownTick,
	playShutterSound,
	readSfxMutedPreference,
	resetBoothAudioForTesting,
	SFX_MUTE_STORAGE_KEY,
	unlockBoothAudio,
	writeSfxMutedPreference,
} from "@/lib/booth-audio";

function createMockAudioParam() {
	return {
		setValueAtTime: vi.fn(),
		linearRampToValueAtTime: vi.fn(),
		exponentialRampToValueAtTime: vi.fn(),
	};
}

function createMockAudioContext() {
	const oscillators: Array<{
		type: string;
		frequency: ReturnType<typeof createMockAudioParam>;
		connect: ReturnType<typeof vi.fn>;
		start: ReturnType<typeof vi.fn>;
		stop: ReturnType<typeof vi.fn>;
	}> = [];
	const bufferSources: Array<{
		buffer: AudioBuffer | null;
		connect: ReturnType<typeof vi.fn>;
		start: ReturnType<typeof vi.fn>;
		stop: ReturnType<typeof vi.fn>;
	}> = [];
	const resume = vi.fn().mockResolvedValue(undefined);
	const createBuffer = vi.fn((_channels: number, length: number) => ({
		getChannelData: () => new Float32Array(length),
	}));

	const instance = {
		state: "suspended" as AudioContextState,
		currentTime: 1.5,
		sampleRate: 44100,
		destination: {},
		resume,
		createBuffer,
		createOscillator: vi.fn(() => {
			const osc = {
				type: "sine",
				frequency: createMockAudioParam(),
				connect: vi.fn(),
				start: vi.fn(),
				stop: vi.fn(),
			};
			oscillators.push(osc);
			return osc;
		}),
		createGain: vi.fn(() => ({
			gain: createMockAudioParam(),
			connect: vi.fn(),
		})),
		createBiquadFilter: vi.fn(() => ({
			type: "bandpass",
			frequency: createMockAudioParam(),
			Q: createMockAudioParam(),
			connect: vi.fn(),
		})),
		createBufferSource: vi.fn(() => {
			const src = {
				buffer: null as AudioBuffer | null,
				connect: vi.fn(),
				start: vi.fn(),
				stop: vi.fn(),
			};
			bufferSources.push(src);
			return src;
		}),
	};

	const ctor = vi.fn(function MockAudioContext() {
		return instance;
	});

	return { ctor, instance, oscillators, bufferSources, resume, createBuffer };
}

describe("booth-audio Web Audio SFX", () => {
	afterEach(() => {
		resetBoothAudioForTesting();
		vi.unstubAllGlobals();
	});

	it("defaults mute preference to false and persists changes in localStorage", () => {
		const storage = new Map<string, string>();
		vi.stubGlobal("window", {
			localStorage: {
				getItem: (key: string) => storage.get(key) ?? null,
				setItem: (key: string, value: string) => {
					storage.set(key, value);
				},
			},
		});

		expect(readSfxMutedPreference()).toBe(false);

		writeSfxMutedPreference(true);
		expect(storage.get(SFX_MUTE_STORAGE_KEY)).toBe("true");
		expect(readSfxMutedPreference()).toBe(true);

		writeSfxMutedPreference(false);
		expect(storage.get(SFX_MUTE_STORAGE_KEY)).toBe("false");
		expect(readSfxMutedPreference()).toBe(false);
	});

	it("gracefully no-ops when Web Audio API is unavailable", () => {
		vi.stubGlobal("window", {});
		expect(() => unlockBoothAudio()).not.toThrow();
		expect(() => playCountdownTick(3)).not.toThrow();
		expect(() => playShutterSound()).not.toThrow();
	});

	it("unlocks a suspended AudioContext and synthesizes distinct final countdown tick pitch", () => {
		const mock = createMockAudioContext();
		vi.stubGlobal("window", { AudioContext: mock.ctor });

		unlockBoothAudio();
		expect(mock.ctor).toHaveBeenCalledTimes(1);
		expect(mock.resume).toHaveBeenCalledTimes(1);

		playCountdownTick(3);
		playCountdownTick(1);

		expect(mock.oscillators).toHaveLength(2);
		expect(mock.oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(660, 1.5);
		expect(mock.oscillators[1].frequency.setValueAtTime).toHaveBeenCalledWith(880, 1.5);
	});

	it("synthesizes two-stage shutter sound and reuses the cached noise buffer", () => {
		const mock = createMockAudioContext();
		vi.stubGlobal("window", { AudioContext: mock.ctor });

		playShutterSound();
		playShutterSound();

		expect(mock.createBuffer).toHaveBeenCalledTimes(1);
		// Each shutter call creates 2 noise sources (first + second curtain) and 2 oscillators.
		expect(mock.bufferSources).toHaveLength(4);
		expect(mock.oscillators).toHaveLength(4);
	});
});
