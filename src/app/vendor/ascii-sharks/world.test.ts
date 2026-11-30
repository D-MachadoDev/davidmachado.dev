import { describe, expect, it } from "vitest";
import { HERO_SHARKS, World } from "./world";

describe("hero shark roster", () => {
	it("gives every shark in the hero its own silhouette", () => {
		const kinds = HERO_SHARKS.map((shark) => shark.kind);
		expect(new Set(kinds).size).toBe(kinds.length);
		expect(kinds).toContain("classic");
	});

	it("keeps every shark at a usable relative size", () => {
		for (const shark of HERO_SHARKS) {
			expect(shark.size).toBeGreaterThan(0);
			expect(shark.size).toBeLessThanOrEqual(1);
		}
	});
});

describe("world feeding & pellets", () => {
	it("drops food pellets, emits feed event, and caps at 36 pellets", () => {
		const world = new World(HERO_SHARKS, 20);
		world.resize(800, 600, 10, 15);

		world.feed(200, 250);
		expect(world.pellets.length).toBe(4);
		expect(world.events.some((e) => e.kind === "feed" && e.x === 200 && e.y === 250)).toBe(true);

		for (let i = 0; i < 12; i++) {
			world.feed(300, 300, 4);
		}
		expect(world.pellets.length).toBeLessThanOrEqual(36);
		expect(world.pellets.length).toBe(36);
	});

	it("lets nearby fish eat pellets within d < 14 and emits pellet_eat", () => {
		const world = new World([], 1);
		world.resize(800, 600, 10, 15);
		world.fish[0].x = 400;
		world.fish[0].y = 300;
		world.fish[0].alarm = 0;

		world.pellets.push({
			id: 99,
			x: 405,
			y: 300,
			vx: 0,
			vy: 0,
			age: 0,
			ttl: 10,
			eaten: false,
		});

		world.step(1 / 60);

		expect(world.events.some((e) => e.kind === "pellet_eat")).toBe(true);
		expect(world.pellets).toHaveLength(0);
	});

	it("expires pellets after their ttl and clears pellets on seed", () => {
		const world = new World(HERO_SHARKS, 10);
		world.resize(800, 600, 10, 15);
		world.feed(100, 100, 3);
		expect(world.pellets).toHaveLength(3);

		for (const pellet of world.pellets) {
			pellet.ttl = 0.05;
		}
		world.step(0.1);
		expect(world.pellets).toHaveLength(0);

		world.feed(100, 100, 4);
		expect(world.pellets).toHaveLength(4);
		world.seed();
		expect(world.pellets).toHaveLength(0);
	});

	it("triggers shark predation, emits eat event, and raises bite animation pulse", () => {
		const world = new World([{ kind: "classic", size: 0.96 }], 1);
		world.resize(800, 600, 10, 15);
		const shark = world.sharks[0];
		shark.hunger = 0.8;
		shark.bite = 0;
		world.fish[0].x = shark.nodes[0] + 4;
		world.fish[0].y = shark.nodes[1];
		world.fish[0].alive = true;

		world.step(1 / 60);

		expect(world.fish[0].alive).toBe(false);
		expect(shark.bite).toBeGreaterThan(0.9);
		expect(shark.hunger).toBeLessThan(0.8);
		expect(world.events.some((e) => e.kind === "eat")).toBe(true);
	});

	it("keeps sharks orbiting in or near the viewport over long cruises", () => {
		const world = new World(HERO_SHARKS, 24);
		world.resize(1280, 800, 10, 15);
		for (let i = 0; i < 1200; i++) {
			world.step(1 / 30);
		}
		const visibleOrNear = world.sharks.filter(
			(s) => s.nodes[0] >= -260 && s.nodes[0] <= 1540 && s.nodes[1] >= -260 && s.nodes[1] <= 1060,
		);
		expect(visibleOrNear.length).toBeGreaterThanOrEqual(2);
	});
});
