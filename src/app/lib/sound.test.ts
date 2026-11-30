import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	isSoundMuted,
	persistSoundMuted,
	playBreakoutBrick,
	playBreakoutLose,
	playBreakoutPaddle,
	playBreakoutPowerup,
	playBreakoutWin,
	playPacmanMunch,
	playPondFeed,
	playPondNibble,
	playStardewChime,
	playStardewNav,
	playStardewSelect,
	playUiClick,
	prefersReducedMotion,
	readStoredSoundMuted,
	SOUND_STORAGE_KEY,
	setSoundMuted,
	subscribeSoundMuted,
	toggleSoundMuted,
	useSoundMuted,
} from "./sound";

interface RecordedGainCall {
	method: string;
	value: number;
}

function createFakeAudioEnv(options?: { reducedMotion?: boolean; throwOnCreate?: boolean }) {
	const createdOscillators: Array<{
		type: OscillatorType;
		started: boolean;
		stopped: boolean;
	}> = [];
	const gainCalls: RecordedGainCall[] = [];
	let contextCount = 0;

	class FakeAudioParam {
		value = 0;
		constructor(private readonly onChange?: (method: string, value: number) => void) {}
		setValueAtTime(v: number) {
			this.value = v;
			this.onChange?.("setValueAtTime", v);
		}
		linearRampToValueAtTime(v: number) {
			this.value = v;
			this.onChange?.("linearRampToValueAtTime", v);
		}
		exponentialRampToValueAtTime(v: number) {
			this.value = v;
			this.onChange?.("exponentialRampToValueAtTime", v);
		}
	}

	class FakeGainNode {
		gain = new FakeAudioParam((method, value) => {
			gainCalls.push({ method, value });
		});
		connect() {
			return this;
		}
	}

	class FakeOscillatorNode {
		type: OscillatorType = "sine";
		frequency = new FakeAudioParam();
		started = false;
		stopped = false;
		connect() {
			return this;
		}
		start() {
			this.started = true;
		}
		stop() {
			this.stopped = true;
		}
	}

	class FakeAudioContext {
		currentTime = 0;
		state: AudioContextState = "suspended";
		destination = {};
		constructor() {
			if (options?.throwOnCreate) {
				throw new Error("AudioContext blocked");
			}
			contextCount += 1;
		}
		resume() {
			this.state = "running";
			return Promise.resolve();
		}
		createGain() {
			return new FakeGainNode();
		}
		createOscillator() {
			const osc = new FakeOscillatorNode();
			createdOscillators.push(osc);
			return osc;
		}
	}

	const values = new Map<string, string>();
	const storage = {
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => {
			values.set(key, value);
		},
	};

	const fakeWindow = {
		AudioContext: FakeAudioContext,
		localStorage: storage,
		matchMedia: (query: string) => ({
			matches: query.includes("prefers-reduced-motion") && Boolean(options?.reducedMotion),
		}),
	};

	return {
		fakeWindow,
		storage,
		getContextCount: () => contextCount,
		createdOscillators,
		gainCalls,
	};
}

describe("sound synthesis & preferences", () => {
	beforeEach(() => {
		setSoundMuted(false);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.useRealTimers();
	});

	it("exposes the expected storage key and hook function", () => {
		expect(SOUND_STORAGE_KEY).toBe("davidmachado.sound");
		expect(typeof useSoundMuted).toBe("function");
	});

	it("is SSR and Node safe when window is undefined", () => {
		expect(prefersReducedMotion()).toBe(false);
		expect(() => {
			playUiClick();
			playPondFeed();
			playPondNibble();
			playBreakoutPaddle();
			playBreakoutBrick(true);
			playBreakoutBrick(false);
			playBreakoutPowerup();
			playBreakoutWin();
			playBreakoutLose();
		}).not.toThrow();
	});

	it("reads and persists muted state safely", () => {
		const values = new Map<string, string>();
		const storage = {
			getItem: (key: string) => values.get(key) ?? null,
			setItem: (key: string, value: string) => values.set(key, value),
		};

		expect(readStoredSoundMuted(storage)).toBe(false);
		persistSoundMuted(true, storage);
		expect(readStoredSoundMuted(storage)).toBe(true);
		persistSoundMuted(false, storage);
		expect(readStoredSoundMuted(storage)).toBe(false);

		const brokenStorage = {
			getItem: () => {
				throw new Error("blocked");
			},
			setItem: () => {
				throw new Error("blocked");
			},
		};
		expect(readStoredSoundMuted(brokenStorage)).toBe(false);
		expect(() => persistSoundMuted(true, brokenStorage)).not.toThrow();
	});

	it("notifies subscribers when muted state changes", () => {
		const listener = vi.fn();
		const unsubscribe = subscribeSoundMuted(listener);

		setSoundMuted(true);
		expect(isSoundMuted()).toBe(true);
		expect(listener).toHaveBeenCalledTimes(1);

		const next = toggleSoundMuted();
		expect(next).toBe(false);
		expect(isSoundMuted()).toBe(false);
		expect(listener).toHaveBeenCalledTimes(2);

		unsubscribe();
		setSoundMuted(true);
		expect(listener).toHaveBeenCalledTimes(2);
	});

	it("lazily creates AudioContext on cues and caps gain at <= 0.06", () => {
		const env = createFakeAudioEnv();
		vi.stubGlobal("window", env.fakeWindow);

		expect(env.getContextCount()).toBe(0);

		playUiClick();
		playPondFeed();
		playBreakoutPaddle();
		playBreakoutBrick(true);
		playBreakoutBrick(false);
		playBreakoutPowerup();
		playBreakoutWin();
		playBreakoutLose();

		expect(env.getContextCount()).toBe(1);
		expect(env.createdOscillators.length).toBeGreaterThanOrEqual(8);
		for (const osc of env.createdOscillators) {
			expect(osc.started).toBe(true);
			expect(osc.stopped).toBe(true);
		}
		for (const call of env.gainCalls) {
			expect(call.value).toBeLessThanOrEqual(0.06);
		}
	});

	it("does not synthesize audio when muted or prefers-reduced-motion is active", () => {
		const mutedEnv = createFakeAudioEnv({ reducedMotion: false });
		vi.stubGlobal("window", mutedEnv.fakeWindow);
		setSoundMuted(true);
		playUiClick();
		playBreakoutWin();
		expect(mutedEnv.createdOscillators).toHaveLength(0);

		setSoundMuted(false);
		const reducedEnv = createFakeAudioEnv({ reducedMotion: true });
		vi.stubGlobal("window", reducedEnv.fakeWindow);
		expect(prefersReducedMotion()).toBe(true);
		playUiClick();
		playPondFeed();
		expect(reducedEnv.createdOscillators).toHaveLength(0);
	});

	it("throttles playPondNibble to >= 140ms between triggers", () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
		const env = createFakeAudioEnv();
		vi.stubGlobal("window", env.fakeWindow);

		playPondNibble();
		expect(env.createdOscillators).toHaveLength(1);

		vi.advanceTimersByTime(100);
		playPondNibble();
		expect(env.createdOscillators).toHaveLength(1);

		vi.advanceTimersByTime(50);
		playPondNibble();
		expect(env.createdOscillators).toHaveLength(2);
	});

	it("handles Web Audio errors cleanly without throwing", () => {
		const brokenEnv = createFakeAudioEnv({ throwOnCreate: true });
		vi.stubGlobal("window", brokenEnv.fakeWindow);

		expect(() => {
			playUiClick();
			playBreakoutPowerup();
		}).not.toThrow();
	});

	it("synthesizes cozy Stardew chimes cleanly and throttles playPacmanMunch >= 260ms", () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-01-01T00:05:00.000Z"));
		const env = createFakeAudioEnv();
		vi.stubGlobal("window", env.fakeWindow);
		setSoundMuted(false);

		playStardewNav();
		expect(env.createdOscillators).toHaveLength(2);

		vi.advanceTimersByTime(100);
		playStardewSelect();
		expect(env.createdOscillators).toHaveLength(3);

		playStardewChime();
		expect(env.createdOscillators).toHaveLength(6);

		playPacmanMunch();
		expect(env.createdOscillators).toHaveLength(7);

		vi.advanceTimersByTime(150);
		playPacmanMunch();
		expect(env.createdOscillators).toHaveLength(7);

		vi.advanceTimersByTime(150);
		playPacmanMunch();
		expect(env.createdOscillators).toHaveLength(8);
	});
});
