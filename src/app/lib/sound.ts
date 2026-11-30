import { useSyncExternalStore } from "react";

export const SOUND_STORAGE_KEY = "davidmachado.sound";

const MAX_GAIN = 0.06;
const NIBBLE_THROTTLE_MS = 140;
const MUNCH_THROTTLE_MS = 260;
const UI_THROTTLE_MS = 75;

type Listener = () => void;

const listeners = new Set<Listener>();
let mutedCache: boolean | null = null;
let audioCtx: AudioContext | null = null;
let audioCtor: typeof AudioContext | null = null;
let masterGain: GainNode | null = null;
let lastNibbleAt = -Infinity;
let lastMunchAt = -Infinity;
let lastUiAt = -Infinity;

function getBrowserStorage(): Storage | null {
	if (typeof window === "undefined") return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}

export function readStoredSoundMuted(
	storage: Pick<Storage, "getItem"> | null = getBrowserStorage(),
): boolean {
	try {
		const value = storage?.getItem(SOUND_STORAGE_KEY) ?? null;
		return value === "muted" || value === "true" || value === "1";
	} catch {
		return false;
	}
}

export function persistSoundMuted(
	muted: boolean,
	storage: Pick<Storage, "setItem"> | null = getBrowserStorage(),
): void {
	try {
		storage?.setItem(SOUND_STORAGE_KEY, muted ? "muted" : "on");
	} catch {
		// Ignore storage write errors in restricted browsing contexts.
	}
}

export function prefersReducedMotion(): boolean {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
		return false;
	}
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return false;
	}
}

export function isSoundMuted(): boolean {
	if (mutedCache !== null) return mutedCache;
	if (typeof window === "undefined") return false;
	mutedCache = readStoredSoundMuted();
	return mutedCache;
}

export function setSoundMuted(muted: boolean): void {
	const next = Boolean(muted);
	mutedCache = next;
	persistSoundMuted(next);
	for (const listener of listeners) {
		listener();
	}
}

export function toggleSoundMuted(): boolean {
	const next = !isSoundMuted();
	setSoundMuted(next);
	return next;
}

export function subscribeSoundMuted(listener: Listener): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function useSoundMuted(): boolean {
	return useSyncExternalStore(subscribeSoundMuted, isSoundMuted, () => false);
}

function canPlay(): boolean {
	if (typeof window === "undefined") return false;
	return !isSoundMuted() && !prefersReducedMotion();
}

function getAudioNodes(): { ctx: AudioContext; master: GainNode } | null {
	if (typeof window === "undefined") return null;
	try {
		const win = window as unknown as {
			AudioContext?: typeof AudioContext;
			webkitAudioContext?: typeof AudioContext;
		};
		const Ctor = win.AudioContext ?? win.webkitAudioContext;
		if (!Ctor) return null;

		let ctx = audioCtx;
		let master = masterGain;
		if (!ctx || !master || audioCtor !== Ctor || ctx.state === "closed") {
			ctx = new Ctor();
			master = ctx.createGain();
			master.gain.value = 1;
			master.connect(ctx.destination);
			audioCtx = ctx;
			audioCtor = Ctor;
			masterGain = master;
		}

		if (ctx.state === "suspended") {
			void ctx.resume().catch(() => {});
		}

		return { ctx, master };
	} catch {
		return null;
	}
}

function playTone(options: {
	type: OscillatorType;
	fromHz: number;
	toHz: number;
	durationSec: number;
	gain: number;
	delaySec?: number;
}): void {
	if (!canPlay()) return;
	const nodes = getAudioNodes();
	if (!nodes) return;

	try {
		const { ctx, master } = nodes;
		const start = ctx.currentTime + (options.delaySec ?? 0);
		const end = start + options.durationSec;
		const peak = Math.min(Math.max(options.gain, 0.001), MAX_GAIN);

		const osc = ctx.createOscillator();
		const env = ctx.createGain();

		osc.type = options.type;
		osc.frequency.setValueAtTime(options.fromHz, start);
		osc.frequency.exponentialRampToValueAtTime(Math.max(options.toHz, 20), end);

		env.gain.setValueAtTime(0.0001, start);
		env.gain.linearRampToValueAtTime(peak, start + Math.min(0.008, options.durationSec * 0.25));
		env.gain.exponentialRampToValueAtTime(0.0001, end);

		osc.connect(env);
		env.connect(master);

		osc.start(start);
		osc.stop(end + 0.005);
	} catch {
		// Audio synthesis must never break interactive UI flows.
	}
}

export function playUiClick(): void {
	const now = typeof performance !== "undefined" ? performance.now() : Date.now();
	if (now >= lastUiAt && now - lastUiAt < UI_THROTTLE_MS) return;
	lastUiAt = now;
	// Warm cozy Stardew-style wooden marimba tap
	playTone({
		type: "triangle",
		fromHz: 520,
		toHz: 390,
		durationSec: 0.042,
		gain: 0.024,
	});
}

export function playStardewSelect(): void {
	const now = typeof performance !== "undefined" ? performance.now() : Date.now();
	if (now >= lastUiAt && now - lastUiAt < UI_THROTTLE_MS) return;
	lastUiAt = now;
	playTone({
		type: "sine",
		fromHz: 587.33,
		toHz: 620,
		durationSec: 0.055,
		gain: 0.026,
	});
}

export function playStardewNav(): void {
	const now = typeof performance !== "undefined" ? performance.now() : Date.now();
	if (now >= lastUiAt && now - lastUiAt < UI_THROTTLE_MS) return;
	lastUiAt = now;
	playTone({
		type: "triangle",
		fromHz: 523.25,
		toHz: 528,
		durationSec: 0.055,
		gain: 0.022,
		delaySec: 0,
	});
	playTone({
		type: "sine",
		fromHz: 783.99,
		toHz: 790,
		durationSec: 0.075,
		gain: 0.024,
		delaySec: 0.045,
	});
}

export function playStardewChime(): void {
	const notes = [523.25, 659.25, 783.99];
	for (let i = 0; i < notes.length; i += 1) {
		playTone({
			type: "sine",
			fromHz: notes[i],
			toHz: notes[i] * 1.005,
			durationSec: 0.09,
			gain: 0.026,
			delaySec: i * 0.048,
		});
	}
}

export function playPacmanMunch(): void {
	const now = typeof performance !== "undefined" ? performance.now() : Date.now();
	if (now >= lastMunchAt && now - lastMunchAt < MUNCH_THROTTLE_MS) return;
	if (!canPlay()) return;
	lastMunchAt = now;
	playTone({
		type: "sine",
		fromHz: 440,
		toHz: 587.33,
		durationSec: 0.045,
		gain: 0.016,
	});
}

export function playPondFeed(): void {
	playTone({
		type: "sine",
		fromHz: 520,
		toHz: 840,
		durationSec: 0.065,
		gain: 0.038,
	});
	playTone({
		type: "sine",
		fromHz: 680,
		toHz: 480,
		durationSec: 0.055,
		gain: 0.025,
		delaySec: 0.035,
	});
}

export function playPondNibble(): void {
	const now = typeof performance !== "undefined" ? performance.now() : Date.now();
	if (now >= lastNibbleAt && now - lastNibbleAt < NIBBLE_THROTTLE_MS) {
		return;
	}
	if (!canPlay()) return;
	lastNibbleAt = now;
	playTone({
		type: "triangle",
		fromHz: 420,
		toHz: 640,
		durationSec: 0.045,
		gain: 0.032,
	});
}

export function playBreakoutPaddle(): void {
	playTone({
		type: "triangle",
		fromHz: 320,
		toHz: 460,
		durationSec: 0.045,
		gain: 0.04,
	});
}

export function playBreakoutBrick(broken: boolean): void {
	if (broken) {
		playTone({
			type: "sine",
			fromHz: 580,
			toHz: 880,
			durationSec: 0.065,
			gain: 0.045,
		});
		return;
	}
	playTone({
		type: "triangle",
		fromHz: 360,
		toHz: 290,
		durationSec: 0.04,
		gain: 0.03,
	});
}

export function playBreakoutPowerup(): void {
	playTone({ type: "sine", fromHz: 523.25, toHz: 540, durationSec: 0.055, gain: 0.04, delaySec: 0 });
	playTone({ type: "sine", fromHz: 659.25, toHz: 680, durationSec: 0.055, gain: 0.042, delaySec: 0.05 });
	playTone({ type: "sine", fromHz: 783.99, toHz: 820, durationSec: 0.075, gain: 0.045, delaySec: 0.1 });
}

export function playBreakoutWin(): void {
	const notes = [523.25, 659.25, 783.99, 1046.5];
	for (let i = 0; i < notes.length; i += 1) {
		playTone({
			type: "sine",
			fromHz: notes[i],
			toHz: notes[i] * 1.01,
			durationSec: 0.085,
			gain: 0.048,
			delaySec: i * 0.06,
		});
	}
}

export function playBreakoutLose(): void {
	playTone({ type: "triangle", fromHz: 340, toHz: 260, durationSec: 0.11, gain: 0.042, delaySec: 0 });
	playTone({ type: "triangle", fromHz: 250, toHz: 185, durationSec: 0.14, gain: 0.04, delaySec: 0.095 });
}
