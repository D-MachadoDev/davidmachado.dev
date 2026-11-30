import { describe, expect, it } from "vitest";
import {
	createPacmanFollowerState,
	parseHexRgb,
	stepPacmanFollower,
} from "./NeonPacmanCursor";

describe("NeonPacmanCursor physics", () => {
	it("stays inactive until cursor enters", () => {
		const state = createPacmanFollowerState();
		stepPacmanFollower(state, 0.016);
		expect(state.active).toBe(false);
		expect(state.pellets).toHaveLength(0);
	});

	it("follows cursor toward an offset, morphs color toward project accent, and fades on idle", () => {
		const state = createPacmanFollowerState();
		state.active = true;
		state.x = 100;
		state.y = 100;
		state.lastPelletX = 100;
		state.lastPelletY = 100;
		state.targetX = 240;
		state.targetY = 100;
		state.targetRgb = parseHexRgb("#3B82F6");

		for (let i = 0; i < 45; i += 1) {
			stepPacmanFollower(state, 0.016);
		}

		expect(state.x).toBeGreaterThan(180);
		expect(state.x).toBeLessThan(240);
		expect(state.opacity).toBeGreaterThan(0.5);
		expect(state.colorRgb[2]).toBeGreaterThan(200);

		for (let i = 0; i < 90; i += 1) {
			stepPacmanFollower(state, 0.05);
		}
		expect(state.opacity).toBeLessThan(0.05);

		state.suppressed = true;
		state.idleTime = 0;
		state.opacity = 0.8;
		for (let i = 0; i < 30; i += 1) {
			stepPacmanFollower(state, 0.05);
		}
		expect(state.opacity).toBeLessThan(0.05);
	});
});
