import { useEffect, useRef } from "react";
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

export interface PacmanFollowerState {
	active: boolean;
	targetX: number;
	targetY: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	angle: number;
	chomp: number;
	opacity: number;
	idleTime: number;
	lastPelletX: number;
	lastPelletY: number;
	pellets: NeonPellet[];
	sparks: NeonSpark[];
}

const PACMAN_RADIUS = 10;
const FOLLOW_OFFSET = 28;
const MAX_PELLETS = 10;
const PELLET_SPACING = 34;
const IDLE_FADE_DELAY = 2.4;

export function createPacmanFollowerState(): PacmanFollowerState {
	return {
		active: false,
		targetX: -200,
		targetY: -200,
		x: -200,
		y: -200,
		vx: 1,
		vy: 0,
		angle: 0,
		chomp: 0,
		opacity: 0,
		idleTime: 0,
		lastPelletX: -200,
		lastPelletY: -200,
		pellets: [],
		sparks: [],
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
	if (!state.active) return;

	const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
	state.idleTime += safeDt;

	const dx = state.targetX - state.x;
	const dy = state.targetY - state.y;
	const dist = Math.hypot(dx, dy);

	// Trail just behind the pointer so Pac-Man never hides links or hovered copy.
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

	const stepDx = state.x - prevX;
	const stepDy = state.y - prevY;
	const speed = Math.hypot(stepDx, stepDy) / safeDt;

	if (dist > 6) {
		const desiredAngle = Math.atan2(dy, dx);
		const deltaAngle = normalizeAngle(desiredAngle - state.angle);
		state.angle = normalizeAngle(state.angle + deltaAngle * Math.min(1, safeDt * 18));
	}

	state.chomp += safeDt * (5.5 + Math.min(speed * 0.028, 12));

	const visibilityTarget = state.idleTime > IDLE_FADE_DELAY ? 0 : 0.9;
	state.opacity += (visibilityTarget - state.opacity) * Math.min(1, safeDt * 6);

	if (Math.hypot(state.targetX - state.lastPelletX, state.targetY - state.lastPelletY) >= PELLET_SPACING) {
		state.pellets.push({
			x: state.targetX,
			y: state.targetY,
			radius: state.pellets.length % 5 === 4 ? 3 : 1.9,
			life: 1,
			power: state.pellets.length % 5 === 4,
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
}: {
	enabled: boolean;
	theme: Theme;
}) {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const themeRef = useRef(theme);
	themeRef.current = theme;

	useEffect(() => {
		if (!enabled) return;
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const state = createPacmanFollowerState();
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

			const isDark = themeRef.current === "dark";
			const strokeNeon = isDark ? "#38BDF8" : "#2563EB";
			const fillCore = isDark ? "rgba(14, 165, 233, 0.24)" : "rgba(37, 99, 235, 0.14)";
			const pelletColor = isDark ? "#FACC15" : "#D97706";
			const sparkColor = isDark ? "#67E8F9" : "#3B82F6";

			ctx.save();
			ctx.globalAlpha = state.opacity;

			// Pellets behind cursor
			for (const pellet of state.pellets) {
				ctx.save();
				ctx.globalAlpha = state.opacity * Math.min(1, pellet.life) * (pellet.power ? 0.95 : 0.7);
				ctx.fillStyle = pellet.power ? pelletColor : strokeNeon;
				ctx.shadowColor = pellet.power ? pelletColor : strokeNeon;
				ctx.shadowBlur = pellet.power ? 10 : 6;
				ctx.beginPath();
				ctx.arc(pellet.x, pellet.y, pellet.radius, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}

			// Sparks
			for (const spark of state.sparks) {
				ctx.save();
				ctx.globalAlpha = state.opacity * (spark.life / spark.maxLife) * 0.85;
				ctx.fillStyle = sparkColor;
				ctx.fillRect(spark.x - 1, spark.y - 1, 2.2, 2.2);
				ctx.restore();
			}

			// Neon Pac-Man wireframe + translucent core
			const mouthHalf = 0.14 + 0.5 * Math.abs(Math.sin(state.chomp));
			ctx.translate(state.x, state.y);
			ctx.rotate(state.angle);

			ctx.shadowColor = strokeNeon;
			ctx.shadowBlur = isDark ? 14 : 9;
			ctx.lineWidth = 1.65;
			ctx.strokeStyle = strokeNeon;
			ctx.fillStyle = fillCore;

			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.arc(0, 0, PACMAN_RADIUS, mouthHalf, Math.PI * 2 - mouthHalf);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();

			// Crisp eye dot
			ctx.shadowBlur = 0;
			ctx.fillStyle = pelletColor;
			ctx.beginPath();
			ctx.arc(2.4, -PACMAN_RADIUS * 0.44, 1.35, 0, Math.PI * 2);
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
		<div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45]">
			<canvas ref={canvasRef} className="h-full w-full" />
		</div>
	);
}
