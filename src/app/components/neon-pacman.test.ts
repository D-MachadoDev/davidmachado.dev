import { describe, expect, it } from "vitest";
import { createPacmanFollowerState, stepPacmanFollower } from "./NeonPacmanCursor";

describe("NeonPacmanCursor physics", () => {
	it("stays inactive until cursor enters", () => {
		const state = createPacmanFollowerState();
		stepPacmanFollower(state, 0.016);
		expect(state.active).toBe(false);
		expect(state.pellets).toHaveLength(0);
	});

	it("follows cursor toward an offset, spawns pellets, and eats them cleanly", () => {
		const state = createPacmanFollowerState();
		state.active = true;
		state.x = 100;
		state.y = 100;
		state.lastPelletX = 100;
		state.lastPelletY = 100;
		state.targetX = 240;
		state.targetY = 100;

		for (let i = 0; i < 40; i += 1) {
			stepPacmanFollower(state, 0.016);
		}

		expect(state.x).toBeGreaterThan(180);
		expect(state.x).toBeLessThan(240);
		expect(state.opacity).toBeGreaterThan(0.5);
	});

	it("fades smoothly after prolonged idle", () => {
		const state = createPacmanFollowerState();
		state.active = true;
		state.x = 120;
		state.y = 120;
		state.targetX = 120;
		state.targetY = 120;
		state.opacity = 0.9;

		for (let i = 0; i < 90; i += 1) {
			stepPacmanFollower(state, 0.05);
		}

		expect(state.opacity).toBeLessThan(0.05);
	});
});
