import { useEffect, useRef } from "react";
import { playPacmanMunch } from "../lib/sound";
import type { Theme } from "../theme";

export interface NeonPellet {
	x: number;
	y: number;
	radius: number;
	life: number;
	power: boolean;
}

export interface NeonSpark {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
}

export type RgbTuple = [number, number, number];

export interface PacmanFollowerState {
	active: boolean;
	targetX: number;
	targetY: number;
	x: number;
	y: number;
	angle: number;
	chomp: number;
	opacity: number;
	idleTime: number;
	lastPelletX: number;
	lastPelletY: number;
	colorRgb: RgbTuple;
	targetRgb: RgbTuple;
	pellets: NeonPellet[];
	sparks: NeonSpark[];
	atePowerPellet: boolean;
	suppressed: boolean;
	overInteractive: boolean;
}

const PACMAN_RADIUS = 9.5;
const FOLLOW_OFFSET = 46;
const MAX_PELLETS = 10;
const PELLET_SPACING = 38;
const IDLE_FADE_DELAY = 0.85;
const NAVBAR_SAFE_ZONE_Y = 72;

export const DEFAULT_PACMAN_DARK: RgbTuple = [250, 204, 21]; // Classic arcade neon yellow
export const DEFAULT_PACMAN_LIGHT: RgbTuple = [234, 179, 8];

export function parseHexRgb(hex: string, fallback: RgbTuple = DEFAULT_PACMAN_DARK): RgbTuple {
	const cleaned = hex.trim().replace(/^#/, "");
	if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return fallback;
	return [
		Number.parseInt(cleaned.slice(0, 2), 16),
		Number.parseInt(cleaned.slice(2, 4), 16),
		Number.parseInt(cleaned.slice(4, 6), 16),
	];
}

export function createPacmanFollowerState(
	initialRgb: RgbTuple = DEFAULT_PACMAN_DARK,
): PacmanFollowerState {
	return {
		active: false,
		targetX: -200,
		targetY: -200,
		x: -200,
		y: -200,
		angle: 0,
		chomp: 0,
		opacity: 0,
		idleTime: 0,
		lastPelletX: -200,
		lastPelletY: -200,
		colorRgb: [...initialRgb],
		targetRgb: [...initialRgb],
		pellets: [],
		sparks: [],
		atePowerPellet: false,
		suppressed: false,
		overInteractive: false,
	};
}

function normalizeAngle(rad: number): number {
	let a = rad;
	while (a > Math.PI) a -= Math.PI * 2;
	while (a < -Math.PI) a += Math.PI * 2;
	return a;
}

function spawnSparkBurst(state: PacmanFollowerState, x: number, y: number, count: number): void {
	for (let i = 0; i < count; i += 1) {
		const theta = (Math.PI * 2 * i) / count + (i % 2 === 0 ? 0.2 : -0.15);
		const speed = 28 + (i % 3) * 18;
		state.sparks.push({
			x,
			y,
			vx: Math.cos(theta) * speed,
			vy: Math.sin(theta) * speed,
			life: 0.34,
			maxLife: 0.34,
		});
	}
	if (state.sparks.length > 24) {
		state.sparks.splice(0, state.sparks.length - 24);
	}
}

export function stepPacmanFollower(state: PacmanFollowerState, dt: number): void {
	state.atePowerPellet = false;
	if (!state.active) return;

	const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
	state.idleTime += safeDt;

	// Smoothly interpolate Pac-Man color toward active project accent
	const colorBlend = Math.min(1, safeDt * 9);
	state.colorRgb[0] += (state.targetRgb[0] - state.colorRgb[0]) * colorBlend;
	state.colorRgb[1] += (state.targetRgb[1] - state.colorRgb[1]) * colorBlend;
	state.colorRgb[2] += (state.targetRgb[2] - state.colorRgb[2]) * colorBlend;

	const dx = state.targetX - state.x;
	const dy = state.targetY - state.y;
	const dist = Math.hypot(dx, dy);

	let goalX = state.x;
	let goalY = state.y;
	if (dist > 1) {
		const stopDist = Math.min(dist, FOLLOW_OFFSET);
		goalX = state.targetX - (dx / dist) * stopDist;
		goalY = state.targetY - (dy / dist) * stopDist;
	}

	const stiffness = 1 - Math.exp(-safeDt * 12.5);
	const prevX = state.x;
	const prevY = state.y;
	state.x += (goalX - state.x) * stiffness;
	state.y += (goalY - state.y) * stiffness;

	const speed = Math.hypot(state.x - prevX, state.y - prevY) / safeDt;

	if (dist > 6) {
		const desiredAngle = Math.atan2(dy, dx);
		const deltaAngle = normalizeAngle(desiredAngle - state.angle);
		state.angle = normalizeAngle(state.angle + deltaAngle * Math.min(1, safeDt * 18));
	}

	state.chomp += safeDt * (6 + Math.min(speed * 0.032, 13));

	const visibilityTarget =
		state.suppressed || state.idleTime > IDLE_FADE_DELAY
			? 0
			: state.overInteractive
				? 0.42
				: 0.9;
	state.opacity += (visibilityTarget - state.opacity) * Math.min(1, safeDt * 8.5);

	if (Math.hypot(state.targetX - state.lastPelletX, state.targetY - state.lastPelletY) >= PELLET_SPACING) {
		const isPower = state.pellets.length % 5 === 4;
		state.pellets.push({
			x: state.targetX,
			y: state.targetY,
			radius: isPower ? 3.2 : 1.9,
			life: 1,
			power: isPower,
		});
		state.lastPelletX = state.targetX;
		state.lastPelletY = state.targetY;
		if (state.pellets.length > MAX_PELLETS) {
			state.pellets.shift();
		}
	}

	for (let i = state.pellets.length - 1; i >= 0; i -= 1) {
		const pellet = state.pellets[i];
		pellet.life -= safeDt * 0.55;
		const eatDist = Math.hypot(pellet.x - state.x, pellet.y - state.y);
		if (eatDist <= PACMAN_RADIUS + 4) {
			spawnSparkBurst(state, pellet.x, pellet.y, pellet.power ? 6 : 3);
			if (pellet.power) {
				state.atePowerPellet = true;
			}
			state.pellets.splice(i, 1);
			continue;
		}
		if (pellet.life <= 0) {
			state.pellets.splice(i, 1);
		}
	}

	for (let i = state.sparks.length - 1; i >= 0; i -= 1) {
		const spark = state.sparks[i];
		spark.life -= safeDt;
		if (spark.life <= 0) {
			state.sparks.splice(i, 1);
			continue;
		}
		spark.x += spark.vx * safeDt;
		spark.y += spark.vy * safeDt;
	}
}

export function NeonPacmanCursor({
	enabled,
	theme,
	routeAccent,
}: {
	enabled: boolean;
	theme: Theme;
	routeAccent?: string;
}) {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const themeRef = useRef(theme);
	themeRef.current = theme;
	const routeAccentRef = useRef(routeAccent);
	routeAccentRef.current = routeAccent;

	useEffect(() => {
		if (!enabled) return;
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const defaultRgb = (): RgbTuple =>
			themeRef.current === "dark" ? DEFAULT_PACMAN_DARK : DEFAULT_PACMAN_LIGHT;

		const state = createPacmanFollowerState(
			routeAccentRef.current ? parseHexRgb(routeAccentRef.current, defaultRgb()) : defaultRgb(),
		);

		let width = 0;
		let height = 0;
		let raf = 0;
		let lastTime = 0;

		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = window.innerWidth;
			height = window.innerHeight;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};
		resize();

		const resolveAccentAt = (clientX: number, clientY: number): RgbTuple => {
			if (routeAccentRef.current) {
				return parseHexRgb(routeAccentRef.current, defaultRgb());
			}
			const hovered = document.elementFromPoint(clientX, clientY);
			const accentHex = hovered
				?.closest<HTMLElement>("[data-project-accent]")
				?.dataset.projectAccent;
			return accentHex ? parseHexRgb(accentHex, defaultRgb()) : defaultRgb();
		};

		const onPointerMove = (event: PointerEvent) => {
			if (!state.active) {
				state.active = true;
				state.x = event.clientX - FOLLOW_OFFSET;
				state.y = event.clientY;
				state.lastPelletX = event.clientX;
				state.lastPelletY = event.clientY;
			}
			state.targetX = event.clientX;
			state.targetY = event.clientY;
			state.idleTime = 0;

			const hovered = document.elementFromPoint(event.clientX, event.clientY);
			state.suppressed =
				event.clientY <= NAVBAR_SAFE_ZONE_Y || Boolean(hovered?.closest("header"));
			state.overInteractive = Boolean(hovered?.closest("a, button, [role='button']"));
			state.targetRgb = resolveAccentAt(event.clientX, event.clientY);
		};

		const onPointerDown = (event: PointerEvent) => {
			if (!state.active) return;
			state.idleTime = 0;
			spawnSparkBurst(state, event.clientX, event.clientY, 6);
		};

		const onPointerLeave = () => {
			state.idleTime = IDLE_FADE_DELAY + 1;
		};

		const draw = () => {
			ctx.clearRect(0, 0, width, height);
			if (!state.active || state.opacity <= 0.01) return;

			if (routeAccentRef.current) {
				state.targetRgb = parseHexRgb(routeAccentRef.current, defaultRgb());
			}

			const isDark = themeRef.current === "dark";
			const r = Math.round(state.colorRgb[0]);
			const g = Math.round(state.colorRgb[1]);
			const b = Math.round(state.colorRgb[2]);
			const neonFill = `rgb(${r}, ${g}, ${b})`;
			const glowColor = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.85 : 0.55})`;
			const crispOutline = isDark ? "rgba(255, 255, 255, 0.55)" : "rgba(15, 23, 42, 0.72)";
			const eyeFill = isDark ? "#07090e" : "#0f172a";

			ctx.save();
			ctx.globalAlpha = state.opacity;

			// Pellets behind cursor
			for (const pellet of state.pellets) {
				ctx.save();
				ctx.globalAlpha = state.opacity * Math.min(1, pellet.life) * (pellet.power ? 0.95 : 0.72);
				ctx.fillStyle = neonFill;
				ctx.shadowColor = glowColor;
				ctx.shadowBlur = pellet.power ? 11 : 6;
				ctx.beginPath();
				ctx.arc(pellet.x, pellet.y, pellet.radius, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}

			// Micro neon sparks
			for (const spark of state.sparks) {
				ctx.save();
				ctx.globalAlpha = state.opacity * (spark.life / spark.maxLife) * 0.85;
				ctx.fillStyle = neonFill;
				ctx.fillRect(spark.x - 1, spark.y - 1, 2.2, 2.2);
				ctx.restore();
			}

			// Classic neon Pac-Man silhouette (vibrant filled wedge, upper cheek eye, glowing rim)
			const mouthHalf = 0.14 + 0.54 * Math.abs(Math.sin(state.chomp));
			ctx.translate(state.x, state.y);
			ctx.rotate(state.angle);

			ctx.shadowColor = glowColor;
			ctx.shadowBlur = isDark ? 16 : 9;
			ctx.fillStyle = neonFill;
			ctx.strokeStyle = crispOutline;
			ctx.lineWidth = isDark ? 1.1 : 1.35;

			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.arc(0, 0, PACMAN_RADIUS, mouthHalf, Math.PI * 2 - mouthHalf);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();

			// Keep eye oriented cleanly on top regardless of left/right heading
			const facingLeft = Math.abs(state.angle) > Math.PI / 2;
			const eyeY = facingLeft ? PACMAN_RADIUS * 0.44 : -PACMAN_RADIUS * 0.44;
			ctx.shadowBlur = 0;
			ctx.fillStyle = eyeFill;
			ctx.beginPath();
			ctx.arc(1.8, eyeY, 1.8, 0, Math.PI * 2);
			ctx.fill();

			ctx.restore();
		};

		const frame = (time: number) => {
			raf = requestAnimationFrame(frame);
			if (document.hidden) return;
			if (!lastTime) {
				lastTime = time;
				draw();
				return;
			}
			const dt = (time - lastTime) / 1000;
			lastTime = time;
			stepPacmanFollower(state, dt);
			if (state.atePowerPellet) {
				playPacmanMunch();
			}
			draw();
		};

		window.addEventListener("resize", resize);
		window.addEventListener("pointermove", onPointerMove, { passive: true });
		window.addEventListener("pointerdown", onPointerDown, { passive: true });
		document.addEventListener("mouseleave", onPointerLeave);
		raf = requestAnimationFrame(frame);

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener("resize", resize);
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("mouseleave", onPointerLeave);
		};
	}, [enabled]);

	if (!enabled) return null;

	return (
		<div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[65]">
			<canvas ref={canvasRef} className="h-full w-full" />
		</div>
	);
}
