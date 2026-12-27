import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { t, type Language } from "../i18n";
import {
  playBreakoutBrick,
  playBreakoutLose,
  playBreakoutPaddle,
  playBreakoutPowerup,
  playBreakoutWin,
  playUiClick,
} from "../lib/sound";
import type { Theme } from "../theme";

/**
 * Reef breaker — a small cabinet in the corner. The board is drawn at 192x120
 * and scaled by CSS, so every edge lands on the same pixel grid the ocean uses.
 */
export const BREAKOUT_WIDTH = 192;
export const BREAKOUT_HEIGHT = 120;
const W = BREAKOUT_WIDTH;
const H = BREAKOUT_HEIGHT;
export const BREAKOUT_COLS = 24;
const COLS = BREAKOUT_COLS;
// The field never goes deeper than 7 rows: with TOP 14 and CELL 8 the lowest
// brick ends at y 70, leaving 40 px of air above the paddle at y 110.
const ROWS = 7;
const CELL = 8;
const TOP = 14;
export const PADDLE_W_BASE = 36;
export const PADDLE_W_WIDE = 52;
const PADDLE_H = 3;
const PADDLE_Y = H - 10;
const BALL_R = 1.8;
const PADDLE_SPEED = 168;
export const PADDLE_TAP_STEP = 12;
export const BASE_BALL_SPEED = 58;
export const STAGE_SPEED_STEP = 5;
export const MAX_BALL_SPEED = 120;
const BALL_SPEED_ACCEL = 1.008;
export const LAUNCH_ANGLE_RAD = 0.45;
const MAX_BALLS = 4;
const MAX_CAPSULES = 2;
const CAPSULE_CHANCE = 0.18;
const WIDE_DURATION = 10;
const DRONE_DURATION = 9;
const DRONE_Y = PADDLE_Y - 10;
const DRONE_FIRE_INTERVAL = 0.42;

type Mode = "ready" | "playing" | "paused" | "won" | "lost";
export type PowerKind = "multi" | "wide" | "drone";

interface Brick {
  x: number;
  y: number;
  hp: number;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
}

interface Capsule {
  x: number;
  y: number;
  vy: number;
  kind: PowerKind;
}

interface LaserPulse {
  x: number;
  y: number;
  vy: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface ScorePopup {
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
}

export const LEVELS: string[][] = [
  // 0: streamlined fish swimming right with clear tail fin
  [
    "..........ooooooo.......",
    "..o.....ooooooooooo.....",
    "..oo..ooooooooooooooo...",
    "..oooooooooooooooooooo..",
    "..oo..ooooooooooooooo...",
    "..o.....ooooooooooo.....",
    "..........ooooooo.......",
  ],
  // 1: recognizable shark silhouette: forked tail, tall dorsal fin, sleek snout
  [
    "............##..........",
    "...........####.........",
    "..#.......#######.......",
    ".###....############....",
    "..####################..",
    ".###...#######..####....",
    "..#......###............",
  ],
  // 2: gliding manta ray with swept wings and tail spine (centered, 24 cols)
  [
    "..........o..o..........",
    ".........oooooo.........",
    "......oooooooooooo......",
    "...####oooooooooo####...",
    ".#######oooooooo#######.",
    ".....oooo..##..oooo.....",
    "...........##...........",
  ],
  // 3: kraken mantle and curling tentacles (centered, 24 cols)
  [
    ".........######.........",
    "........########........",
    ".......##oo##oo##.......",
    ".......##########.......",
    ".....oo..oo..oo..oo.....",
    "...oo...oo....oo...oo...",
    "..o....o........o....o..",
  ],
  // 4: clean staggered tide waves
  [
    "...###....###....###....",
    "........................",
    ".###....###....###....##",
    "........................",
    "...###....###....###....",
    "........................",
    ".###....###....###....##",
  ],
];

const FIGURE_KEYS = [
  "game.figure.fish",
  "game.figure.shark",
  "game.figure.manta",
  "game.figure.kraken",
  "game.figure.tide",
] as const;

const POWER_KINDS: readonly PowerKind[] = ["multi", "wide", "drone"];

export interface CapsuleCanvasContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  globalAlpha: number;
  lineWidth: number;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  strokeRect: (x: number, y: number, w: number, h: number) => void;
  beginPath: () => void;
  arc: (x: number, y: number, radius: number, startAngle: number, endAngle: number) => void;
  fill: () => void;
}

export function getCapsuleColors(theme: Theme): Record<PowerKind, string> {
  return {
    multi: theme === "dark" ? "#38BDF8" : "#0369A1",
    wide: theme === "dark" ? "#34D399" : "#047857",
    drone: theme === "dark" ? "#FBBF24" : "#B45309",
  };
}

export function getPowerIconColorClass(kind: PowerKind, theme: Theme): string {
  if (kind === "multi") return theme === "dark" ? "text-sky-400" : "text-sky-700";
  if (kind === "wide") return theme === "dark" ? "text-emerald-400" : "text-emerald-700";
  return theme === "dark" ? "text-amber-400" : "text-amber-700";
}

export function drawPowerCapsule(
  ctx: CapsuleCanvasContext,
  kind: PowerKind,
  cx: number,
  cy: number,
  color: string,
  ink: string,
): void {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.22;
  ctx.fillRect(cx - 7, cy - 5, 14, 10);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - 6.5, cy - 4.5, 13, 9);
  ctx.fillStyle = ink;

  if (kind === "multi") {
    ctx.beginPath();
    ctx.arc(cx - 3, cy, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 3, cy, 1.9, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (kind === "wide") {
    ctx.fillRect(cx - 4.5, cy - 1, 9, 2);
    ctx.fillRect(cx - 5, cy - 2.5, 1.5, 5);
    ctx.fillRect(cx + 3.5, cy - 2.5, 1.5, 5);
    return;
  }

  // Matches the real hovering drone: wings, fuselage, and a single upward pulse.
  ctx.fillRect(cx - 4.5, cy + 1, 9, 1.5);
  ctx.fillRect(cx - 1.5, cy, 3, 3);
  ctx.fillRect(cx - 0.75, cy - 3.5, 1.5, 2.5);
}

export function PowerIcon({
  kind,
  label,
  className = "h-3 w-4 shrink-0",
}: {
  kind: PowerKind;
  label: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 12"
      role="img"
      aria-label={label}
      className={className}
      fill="currentColor"
    >
      <title>{label}</title>
      {kind === "multi" && (
        <>
          <circle cx="4" cy="6" r="2.4" />
          <circle cx="12" cy="6" r="2.4" />
        </>
      )}
      {kind === "wide" && (
        <>
          <rect x="1.5" y="4.75" width="13" height="2.5" rx="0.75" />
          <rect x="1" y="2.5" width="1.5" height="7" rx="0.5" />
          <rect x="13.5" y="2.5" width="1.5" height="7" rx="0.5" />
        </>
      )}
      {kind === "drone" && (
        <>
          <rect x="1.5" y="7" width="13" height="2" rx="0.75" />
          <rect x="6" y="5.5" width="4" height="4.5" rx="0.75" />
          <rect x="7.2" y="1" width="1.6" height="3.2" rx="0.5" />
        </>
      )}
    </svg>
  );
}

function buildBricks(stage: number): Brick[] {
  const pattern = LEVELS[stage % LEVELS.length];
  const bricks: Brick[] = [];
  for (let row = 0; row < ROWS; row += 1) {
    const line = (pattern[row] ?? "").padEnd(COLS, ".").slice(0, COLS);
    for (let column = 0; column < COLS; column += 1) {
      const cell = line[column];
      if (cell === "." || cell === " ") continue;
      bricks.push({
        x: column * CELL,
        y: TOP + row * CELL,
        hp: cell === "#" ? 2 : 1,
      });
    }
  }
  return bricks;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getBallSpeedForRound(round: number): number {
  return Math.min(BASE_BALL_SPEED + Math.max(0, round) * STAGE_SPEED_STEP, MAX_BALL_SPEED);
}

export function stepPaddleX(
  paddleX: number,
  paddleW: number,
  direction: -1 | 1,
  step = PADDLE_TAP_STEP,
): number {
  return clamp(paddleX + direction * step, 0, W - paddleW);
}

export function computeLaunchVelocity(
  speed: number,
  direction: -1 | 1,
): { vx: number; vy: number } {
  const angle = direction * LAUNCH_ANGLE_RAD;
  return {
    vx: Math.sin(angle) * speed,
    vy: -Math.cos(angle) * speed,
  };
}

export interface GlobalKeyContext {
  key: string;
  repeat: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  visible: boolean;
  released: boolean;
  hasOpenDialog: boolean;
  activeTagName: string | null;
  activeIsEditable: boolean;
  activeInsideInteractive: boolean;
  defaultPrevented: boolean;
}

export type GlobalKeyAction = "left" | "right" | "launch" | "escape" | null;

export function resolveGlobalBreakoutKey(ctx: GlobalKeyContext): GlobalKeyAction {
  if (!ctx.visible || ctx.hasOpenDialog || ctx.defaultPrevented) return null;
  if (ctx.key === "Escape") return "escape";
  if (ctx.released) return null;
  if (ctx.ctrlKey || ctx.metaKey || ctx.altKey) return null;
  if (ctx.activeIsEditable || ctx.activeInsideInteractive) return null;
  const tag = ctx.activeTagName?.toUpperCase() ?? "BODY";
  if (tag !== "BODY" && tag !== "HTML" && tag !== "MAIN") return null;
  if (ctx.key === "ArrowLeft") return "left";
  if (ctx.key === "ArrowRight") return "right";
  if (ctx.key === " " && !ctx.repeat) return "launch";
  return null;
}

function createPaddleBall(paddleX: number, paddleW: number): Ball {
  return {
    x: paddleX + paddleW / 2,
    y: PADDLE_Y - BALL_R - 1,
    vx: 0,
    vy: 0,
    trail: [],
  };
}

export function PondBreakout({ language, theme }: { language: Language; theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startStageRef = useRef(0);
  const roundRef = useRef(0);
  const releasedRef = useRef(false);
  const [keyboardReleased, setKeyboardReleased] = useState(false);
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const [hud, setHud] = useState({
    score: 0,
    lives: 3,
    stage: 0,
    mode: "ready" as Mode,
    ballCount: 1,
    wide: false,
    drone: false,
  });
  const [visible, setVisible] = useState(false);

  const game = useRef({
    mode: "ready" as Mode,
    stage: 0,
    score: 0,
    lives: 3,
    paddleX: W / 2 - PADDLE_W_BASE / 2,
    paddleW: PADDLE_W_BASE,
    balls: [createPaddleBall(W / 2 - PADDLE_W_BASE / 2, PADDLE_W_BASE)],
    bricks: buildBricks(0),
    speed: BASE_BALL_SPEED,
    capsules: [] as Capsule[],
    lasers: [] as LaserPulse[],
    wideLeft: 0,
    droneLeft: 0,
    droneX: W / 2,
    droneCooldown: 0,
    sparks: [] as Spark[],
    popups: [] as ScorePopup[],
    pressed: { left: false, right: false },
  });

  const publish = useCallback(() => {
    const g = game.current;
    setHud({
      score: g.score,
      lives: g.lives,
      stage: g.stage,
      mode: g.mode,
      ballCount: g.balls.length,
      wide: g.wideLeft > 0,
      drone: g.droneLeft > 0,
    });
  }, []);

  const ready = useCallback(
    (stage: number) => {
      const g = game.current;
      g.paddleW = PADDLE_W_BASE;
      g.paddleX = clamp(g.paddleX, 0, W - g.paddleW);
      g.balls = [createPaddleBall(g.paddleX, g.paddleW)];
      g.bricks = buildBricks(stage);
      g.capsules = [];
      g.lasers = [];
      g.wideLeft = 0;
      g.droneLeft = 0;
      g.droneX = g.paddleX + g.paddleW / 2;
      g.droneCooldown = 0;
      g.sparks = [];
      g.popups = [];
      g.speed = getBallSpeedForRound(roundRef.current);
      g.mode = "ready";
      publish();
      wakeLoopRef.current?.();
    },
    [publish],
  );

  const launch = useCallback((direction?: -1 | 1) => {
    const g = game.current;
    if (g.mode !== "ready") return;
    const dir: -1 | 1 = direction ?? (Math.random() > 0.5 ? 1 : -1);
    const { vx, vy } = computeLaunchVelocity(g.speed, dir);
    const primary = g.balls[0] ?? createPaddleBall(g.paddleX, g.paddleW);
    primary.vx = vx;
    primary.vy = vy;
    g.balls = [primary];
    g.mode = "playing";
    playUiClick();
    publish();
    wakeLoopRef.current?.();
  }, [publish]);

  const reset = useCallback(() => {
    const g = game.current;
    const initialStage = startStageRef.current;
    roundRef.current = 0;
    g.stage = initialStage;
    g.score = 0;
    g.lives = 3;
    g.paddleW = PADDLE_W_BASE;
    g.paddleX = W / 2 - PADDLE_W_BASE / 2;
    ready(initialStage);
  }, [ready]);

  useEffect(() => {
    const initialStage = Math.floor(Math.random() * LEVELS.length);
    startStageRef.current = initialStage;
    if (initialStage !== 0) {
      game.current.stage = initialStage;
      ready(initialStage);
    }
  }, [ready]);

  const cycleFigure = useCallback(() => {
    playUiClick();
    const g = game.current;
    const nextStage = (g.stage + 1) % LEVELS.length;
    g.stage = nextStage;
    g.paddleW = PADDLE_W_BASE;
    g.paddleX = W / 2 - PADDLE_W_BASE / 2;
    ready(nextStage);
  }, [ready]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const observer = new IntersectionObserver(
      (entries) => setVisible(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.15 },
    );
    observer.observe(canvas);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !visible) return;

    // The parent applies the theme attribute in its own effect and child
    // effects run first, so the tokens are read on the first frame instead of
    // here; otherwise the board paints one theme behind the page.
    let ink = "";
    let accent = "";

    let raf = 0;
    let last = 0;

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    let reducedMotion = motionQuery?.matches ?? false;

    const capsuleColors = getCapsuleColors(theme);

    const draw = () => {
      if (!ink) {
        const style = getComputedStyle(document.documentElement);
        const inkFallback = theme === "dark" ? "#EDEDED" : "#171717";
        const accentFallback = theme === "dark" ? "#3B82F6" : "#1D4ED8";
        ink = style.getPropertyValue("--foreground").trim() || inkFallback;
        accent = style.getPropertyValue("--accent").trim() || accentFallback;
      }
      const g = game.current;
      const gold = theme === "dark" ? "#FBBF24" : "#D97706";
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += CELL * 2) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, H);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const brick of g.bricks) {
        ctx.globalAlpha = brick.hp > 1 ? 0.95 : 0.65;
        ctx.fillStyle = accent;
        ctx.fillRect(brick.x + 1, brick.y + 1, CELL - 2, CELL - 3);
      }
      ctx.globalAlpha = 1;

      // Falling power-up capsules
      if (g.capsules.length > 0) {
        for (const capsule of g.capsules) {
          drawPowerCapsule(
            ctx,
            capsule.kind,
            Math.round(capsule.x),
            Math.round(capsule.y),
            capsuleColors[capsule.kind],
            ink,
          );
        }
      }

      // Drone laser pulses
      if (g.lasers.length > 0) {
        ctx.fillStyle = gold;
        for (const laser of g.lasers) {
          ctx.fillRect(Math.round(laser.x - 0.5), Math.round(laser.y - 3), 1.5, 4);
        }
      }

      // Hovering aerial drone glider above paddle
      if (g.droneLeft > 0) {
        const blink = !reducedMotion && g.droneLeft < 2 && Math.floor(g.droneLeft * 8) % 2 === 0;
        ctx.globalAlpha = blink ? 0.45 : 1;
        const dx = Math.round(g.droneX);
        ctx.fillStyle = gold;
        // Wings
        ctx.fillRect(dx - 5, DRONE_Y, 10, 1.5);
        // Fuselage & nose emitter
        ctx.fillStyle = ink;
        ctx.fillRect(dx - 2, DRONE_Y - 1.5, 4, 3);
        ctx.fillStyle = gold;
        ctx.fillRect(dx - 0.5, DRONE_Y - 3, 1.5, 1.5);
        ctx.globalAlpha = 1;
      }

      // Ball trails and balls
      if (!reducedMotion) {
        ctx.fillStyle = accent;
        for (const ball of g.balls) {
          for (let index = 0; index < ball.trail.length; index += 1) {
            const point = ball.trail[index];
            ctx.globalAlpha = 0.04 + (index / ball.trail.length) * 0.18;
            ctx.fillRect(Math.round(point.x), Math.round(point.y), 2, 2);
          }
        }
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = g.wideLeft > 0 ? capsuleColors.wide : ink;
      ctx.fillRect(Math.round(g.paddleX), PADDLE_Y, g.paddleW, PADDLE_H);

      ctx.fillStyle = ink;
      for (const ball of g.balls) {
        ctx.fillRect(
          Math.round(ball.x - BALL_R),
          Math.round(ball.y - BALL_R),
          BALL_R * 2,
          BALL_R * 2,
        );
      }

      if (g.sparks.length > 0 || g.popups.length > 0) {
        ctx.fillStyle = gold;
        for (const spark of g.sparks) {
          ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife) * 0.85;
          ctx.fillRect(Math.round(spark.x), Math.round(spark.y), 1.5, 1.5);
        }
        ctx.font = "600 6px monospace";
        ctx.textAlign = "center";
        for (const popup of g.popups) {
          ctx.globalAlpha = Math.max(0, popup.life / popup.maxLife) * 0.9;
          ctx.fillText(popup.text, Math.round(popup.x), Math.round(popup.y));
        }
        ctx.globalAlpha = 1;
      }
    };

    const pushPopup = (x: number, y: number, text: string) => {
      const g = game.current;
      g.popups.push({
        x: clamp(x, 12, W - 12),
        y: Math.max(8, y - 2),
        text,
        life: 0.55,
        maxLife: 0.55,
      });
      if (g.popups.length > 6) g.popups.shift();
    };

    const spawnHitFx = (cx: number, cy: number, points: number, broken: boolean) => {
      if (reducedMotion) return;
      const g = game.current;
      const count = broken ? 7 : 3;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const velocity = (broken ? 26 : 16) + Math.random() * 18;
        g.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - 6,
          life: 0.38,
          maxLife: 0.38,
        });
      }
      if (g.sparks.length > 28) g.sparks.splice(0, g.sparks.length - 28);
      pushPopup(cx, cy, `+${points}`);
    };

    const maybeDropCapsule = (cx: number, cy: number) => {
      const g = game.current;
      if (g.capsules.length >= MAX_CAPSULES || Math.random() >= CAPSULE_CHANCE) return;
      const kind = POWER_KINDS[Math.floor(Math.random() * POWER_KINDS.length)];
      g.capsules.push({ x: cx, y: cy, vy: 34, kind });
    };

    const applyPower = (kind: PowerKind) => {
      const g = game.current;
      if (kind === "multi") {
        const existing = [...g.balls];
        for (const src of existing) {
          if (g.balls.length >= MAX_BALLS) break;
          const baseAngle = Math.atan2(src.vy, src.vx);
          const offset = g.balls.length % 2 === 0 ? 0.36 : -0.36;
          const angle = baseAngle + offset;
          g.balls.push({
            x: src.x,
            y: src.y,
            vx: Math.cos(angle) * g.speed,
            vy: Math.sin(angle) * g.speed,
            trail: [],
          });
        }
      } else if (kind === "wide") {
        g.wideLeft = WIDE_DURATION;
        g.paddleW = PADDLE_W_WIDE;
        g.paddleX = clamp(g.paddleX - (PADDLE_W_WIDE - PADDLE_W_BASE) / 2, 0, W - g.paddleW);
      } else {
        if (g.droneLeft <= 0) {
          g.droneX = g.paddleX + g.paddleW / 2;
        }
        g.droneLeft = DRONE_DURATION;
        g.droneCooldown = 0.08;
      }
      playBreakoutPowerup();
      publish();
    };

    const hitBrick = (index: number) => {
      const g = game.current;
      const brick = g.bricks[index];
      brick.hp -= 1;
      const broken = brick.hp <= 0;
      const points = broken ? 10 : 5;
      g.score += points;
      const cx = brick.x + CELL / 2;
      const cy = brick.y + CELL / 2;
      spawnHitFx(cx, cy, points, broken);
      playBreakoutBrick(broken);
      if (broken) {
        g.bricks.splice(index, 1);
        maybeDropCapsule(cx, cy);
      }
      publish();
      return broken;
    };

    const update = (dt: number) => {
      const g = game.current;

      for (let i = g.sparks.length - 1; i >= 0; i -= 1) {
        const spark = g.sparks[i];
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.vy += 40 * dt;
        spark.life -= dt;
        if (spark.life <= 0) g.sparks.splice(i, 1);
      }
      for (let i = g.popups.length - 1; i >= 0; i -= 1) {
        const popup = g.popups[i];
        popup.y -= 14 * dt;
        popup.life -= dt;
        if (popup.life <= 0) g.popups.splice(i, 1);
      }

      if (g.mode !== "playing" && g.mode !== "ready") return;

      if (g.pressed.left) g.paddleX -= PADDLE_SPEED * dt;
      if (g.pressed.right) g.paddleX += PADDLE_SPEED * dt;
      g.paddleX = clamp(g.paddleX, 0, W - g.paddleW);

      if (g.mode === "ready") {
        const primary = g.balls[0];
        if (primary) {
          primary.x = g.paddleX + g.paddleW / 2;
          primary.y = PADDLE_Y - BALL_R - 1;
        }
        return;
      }

      let hudDirty = false;
      if (g.wideLeft > 0) {
        g.wideLeft = Math.max(0, g.wideLeft - dt);
        if (g.wideLeft === 0) {
          g.paddleW = PADDLE_W_BASE;
          g.paddleX = clamp(g.paddleX, 0, W - g.paddleW);
          hudDirty = true;
        }
      }

      if (g.droneLeft > 0) {
        g.droneLeft = Math.max(0, g.droneLeft - dt);
        const targetX = g.paddleX + g.paddleW / 2;
        g.droneX += (targetX - g.droneX) * Math.min(1, dt * 10);
        g.droneCooldown -= dt;
        if (g.droneCooldown <= 0 && g.droneLeft > 0) {
          g.droneCooldown = DRONE_FIRE_INTERVAL;
          if (g.lasers.length < 8) {
            g.lasers.push({ x: g.droneX, y: DRONE_Y - 3, vy: -145 });
          }
        }
        if (g.droneLeft === 0) {
          hudDirty = true;
        }
      }

      // Move drone lasers and check brick hits
      for (let li = g.lasers.length - 1; li >= 0; li -= 1) {
        const laser = g.lasers[li];
        laser.y += laser.vy * dt;
        if (laser.y < 0) {
          g.lasers.splice(li, 1);
          continue;
        }
        for (let bi = 0; bi < g.bricks.length; bi += 1) {
          const brick = g.bricks[bi];
          if (
            laser.x >= brick.x &&
            laser.x <= brick.x + CELL &&
            laser.y - 4 <= brick.y + CELL &&
            laser.y >= brick.y
          ) {
            hitBrick(bi);
            g.lasers.splice(li, 1);
            break;
          }
        }
      }

      // Move falling capsules and check paddle catch
      for (let ci = g.capsules.length - 1; ci >= 0; ci -= 1) {
        const capsule = g.capsules[ci];
        capsule.y += capsule.vy * dt;
        const caught =
          capsule.y + 3.5 >= PADDLE_Y &&
          capsule.y - 3.5 <= PADDLE_Y + PADDLE_H &&
          capsule.x + 4.5 >= g.paddleX &&
          capsule.x - 4.5 <= g.paddleX + g.paddleW;
        if (caught) {
          g.capsules.splice(ci, 1);
          applyPower(capsule.kind);
          continue;
        }
        if (capsule.y - 4 > H) {
          g.capsules.splice(ci, 1);
        }
      }

      const steps = Math.max(1, Math.ceil((g.speed * dt) / (BALL_R * 1.2)));
      const slice = dt / steps;

      for (let bi = g.balls.length - 1; bi >= 0; bi -= 1) {
        const ball = g.balls[bi];
        let lost = false;

        for (let step = 0; step < steps; step += 1) {
          ball.x += ball.vx * slice;
          ball.y += ball.vy * slice;

          if (ball.x - BALL_R < 0) {
            ball.x = BALL_R;
            ball.vx = Math.abs(ball.vx);
          } else if (ball.x + BALL_R > W) {
            ball.x = W - BALL_R;
            ball.vx = -Math.abs(ball.vx);
          }
          if (ball.y - BALL_R < 0) {
            ball.y = BALL_R;
            ball.vy = Math.abs(ball.vy);
          }

          const paddleHit =
            ball.y + BALL_R >= PADDLE_Y &&
            ball.y - BALL_R <= PADDLE_Y + PADDLE_H &&
            ball.x >= g.paddleX - BALL_R &&
            ball.x <= g.paddleX + g.paddleW + BALL_R &&
            ball.vy > 0;

          if (paddleHit) {
            const offset = (ball.x - (g.paddleX + g.paddleW / 2)) / (g.paddleW / 2);
            const angle = clamp(offset, -1, 1) * (Math.PI / 3);
            ball.y = PADDLE_Y - BALL_R;
            ball.vx = Math.sin(angle) * g.speed;
            ball.vy = -Math.cos(angle) * g.speed;
            playBreakoutPaddle();
          }

          for (let index = 0; index < g.bricks.length; index += 1) {
            const brick = g.bricks[index];
            if (
              ball.x + BALL_R < brick.x ||
              ball.x - BALL_R > brick.x + CELL ||
              ball.y + BALL_R < brick.y ||
              ball.y - BALL_R > brick.y + CELL
            ) {
              continue;
            }

            const overlapX =
              Math.min(ball.x + BALL_R, brick.x + CELL) - Math.max(ball.x - BALL_R, brick.x);
            const overlapY =
              Math.min(ball.y + BALL_R, brick.y + CELL) - Math.max(ball.y - BALL_R, brick.y);

            if (overlapX < overlapY) ball.vx = -ball.vx;
            else ball.vy = -ball.vy;

            g.speed = Math.min(g.speed * BALL_SPEED_ACCEL, MAX_BALL_SPEED);
            const magnitude = Math.hypot(ball.vx, ball.vy) || 1;
            ball.vx = (ball.vx / magnitude) * g.speed;
            ball.vy = (ball.vy / magnitude) * g.speed;

            hitBrick(index);
            break;
          }

          if (ball.y - BALL_R > H) {
            lost = true;
            break;
          }
        }

        if (lost) {
          g.balls.splice(bi, 1);
          hudDirty = true;
        } else if (!reducedMotion) {
          ball.trail.push({ x: ball.x, y: ball.y });
          if (ball.trail.length > 8) ball.trail.shift();
        }
      }

      if (g.bricks.length === 0) {
        g.mode = "won";
        g.stage += 1;
        roundRef.current += 1;
        g.paddleW = PADDLE_W_BASE;
        g.paddleX = W / 2 - PADDLE_W_BASE / 2;
        playBreakoutWin();
        ready(g.stage);
        g.mode = "won";
        publish();
        return;
      }

      if (g.balls.length === 0) {
        g.lives -= 1;
        g.paddleW = PADDLE_W_BASE;
        g.paddleX = W / 2 - PADDLE_W_BASE / 2;
        if (g.lives <= 0) {
          g.mode = "lost";
          g.capsules = [];
          g.lasers = [];
          g.wideLeft = 0;
          g.droneLeft = 0;
          playBreakoutLose();
          publish();
        } else {
          ready(g.stage);
        }
        return;
      }

      if (hudDirty) {
        publish();
      }
    };

    const isIdle = () => {
      const g = game.current;
      return (
        g.mode !== "playing" &&
        g.sparks.length === 0 &&
        g.popups.length === 0 &&
        !g.pressed.left &&
        !g.pressed.right
      );
    };

    const frame = (time: number) => {
      raf = 0;
      if (document.hidden) {
        last = 0;
        return;
      }
      if (!last) {
        last = time;
        draw();
      } else {
        const dt = Math.min((time - last) / 1000, 1 / 30);
        last = time;
        update(dt);
        draw();
      }
      if (!isIdle()) {
        raf = requestAnimationFrame(frame);
      } else {
        last = 0;
      }
    };

    const scheduleFrame = () => {
      if (raf || document.hidden || isIdle()) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const wakeLoop = () => {
      if (document.hidden) return;
      draw();
      scheduleFrame();
    };
    wakeLoopRef.current = wakeLoop;

    const onMotionChange = () => {
      reducedMotion = motionQuery?.matches ?? false;
      if (reducedMotion) {
        for (const ball of game.current.balls) {
          ball.trail = [];
        }
        game.current.sparks = [];
      }
      if (!document.hidden) draw();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        last = 0;
      } else {
        wakeLoop();
      }
    };

    motionQuery?.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    wakeLoop();

    return () => {
      if (wakeLoopRef.current === wakeLoop) {
        wakeLoopRef.current = null;
      }
      motionQuery?.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [visible, ready, publish, theme]);

  const releaseKeyboard = useCallback(() => {
    const g = game.current;
    releasedRef.current = true;
    setKeyboardReleased(true);
    if (g.mode === "playing") {
      g.mode = "paused";
      publish();
    }
    g.pressed.left = false;
    g.pressed.right = false;
    if (document.activeElement === canvasRef.current) {
      canvasRef.current?.blur();
    }
  }, [publish]);

  const act = useCallback(() => {
    releasedRef.current = false;
    setKeyboardReleased(false);
    const g = game.current;
    if (g.mode === "paused") {
      g.mode = "playing";
      publish();
      wakeLoopRef.current?.();
      return;
    }
    if (g.mode === "ready") launch();
    else if (g.mode === "won") {
      ready(g.stage);
      launch();
    } else if (g.mode === "lost") {
      reset();
      launch();
    }
  }, [launch, publish, ready, reset]);

  const applyDirectionPress = useCallback(
    (dir: -1 | 1, isRepeat: boolean) => {
      const g = game.current;
      if (g.mode === "paused") {
        g.mode = "playing";
        publish();
      }
      releasedRef.current = false;
      setKeyboardReleased(false);
      const isFreshPress = !isRepeat && (dir === -1 ? !g.pressed.left : !g.pressed.right);
      if (dir === -1) g.pressed.left = true;
      else g.pressed.right = true;
      if (isFreshPress) {
        g.paddleX = stepPaddleX(g.paddleX, g.paddleW, dir);
        if (g.mode === "ready") {
          const primary = g.balls[0];
          if (primary) {
            primary.x = g.paddleX + g.paddleW / 2;
          }
          launch(dir);
          return;
        }
      }
      wakeLoopRef.current?.();
    },
    [launch, publish],
  );

  useEffect(() => {
    const isEditableElement = (el: Element | null) => {
      if (!el || !(el instanceof HTMLElement)) return false;
      return el.isContentEditable || el.getAttribute("contenteditable") === "true";
    };

    const isInsideInteractive = (el: Element | null) => {
      if (!el) return false;
      return Boolean(
        el.closest(
          'a,button,input,textarea,select,summary,[contenteditable="true"],[role="dialog"],[role="menu"],[role="listbox"],[role="combobox"]',
        ),
      );
    };

    const onWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      const active = document.activeElement;
      if (active === canvasRef.current) return;
      const hasOpenDialog = Boolean(document.querySelector('[role="dialog"], dialog[open]'));
      const action = resolveGlobalBreakoutKey({
        key: event.key,
        repeat: event.repeat,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        altKey: event.altKey,
        visible,
        released: releasedRef.current,
        hasOpenDialog,
        activeTagName: active?.tagName ?? null,
        activeIsEditable: isEditableElement(active),
        activeInsideInteractive: isInsideInteractive(active),
        defaultPrevented: event.defaultPrevented,
      });
      if (!action) return;
      if (action === "escape") {
        releaseKeyboard();
        return;
      }
      event.preventDefault();
      if (action === "launch") {
        act();
        return;
      }
      applyDirectionPress(action === "left" ? -1 : 1, event.repeat);
    };

    const onWindowKeyUp = (event: globalThis.KeyboardEvent) => {
      const g = game.current;
      if (event.key === "ArrowLeft") g.pressed.left = false;
      if (event.key === "ArrowRight") g.pressed.right = false;
    };

    const onWindowBlur = () => {
      const g = game.current;
      g.pressed.left = false;
      g.pressed.right = false;
    };

    window.addEventListener("keydown", onWindowKeyDown);
    window.addEventListener("keyup", onWindowKeyUp);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      window.removeEventListener("keydown", onWindowKeyDown);
      window.removeEventListener("keyup", onWindowKeyUp);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [visible, act, applyDirectionPress, releaseKeyboard]);

  const movePaddle = (event: PointerEvent<HTMLCanvasElement>) => {
    const g = game.current;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    g.paddleX = clamp(x - g.paddleW / 2, 0, W - g.paddleW);
    if (g.mode === "ready") {
      const primary = g.balls[0];
      if (primary) {
        primary.x = g.paddleX + g.paddleW / 2;
      }
      wakeLoopRef.current?.();
    }
  };

  // Keys while the board has focus, including Enter (L-008: links keep Enter).
  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      releaseKeyboard();
      return;
    }
    // A focused canvas still receives keys before an intersection update after scrolling.
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight ||
        bounds.right <= 0 || bounds.left >= window.innerWidth) return;
    if (event.key === "ArrowLeft" || event.key === "a") {
      event.preventDefault();
      applyDirectionPress(-1, event.repeat);
    } else if (event.key === "ArrowRight" || event.key === "d") {
      event.preventDefault();
      applyDirectionPress(1, event.repeat);
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) act();
    }
  };

  const onKeyUp = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const g = game.current;
    if (event.key === "ArrowLeft" || event.key === "a") g.pressed.left = false;
    if (event.key === "ArrowRight" || event.key === "d") g.pressed.right = false;
  };

  const status = (() => {
    if (hud.mode === "won") return t(language, "game.win");
    if (hud.mode === "lost") return t(language, "game.lose");
    if (hud.mode === "paused") return t(language, "game.paused");
    if (hud.mode === "ready") return t(language, "game.start");
    return `${t(language, "game.level")} ${hud.stage + 1}`;
  })();

  const figureTitle = t(language, FIGURE_KEYS[hud.stage % FIGURE_KEYS.length]);

  const powerPips: { key: PowerKind; label: string; colorClass: string }[] = [];
  if (hud.ballCount > 1) {
    powerPips.push({
      key: "multi",
      label: t(language, "game.power.multi"),
      colorClass: getPowerIconColorClass("multi", theme),
    });
  }
  if (hud.wide) {
    powerPips.push({
      key: "wide",
      label: t(language, "game.power.wide"),
      colorClass: getPowerIconColorClass("wide", theme),
    });
  }
  if (hud.drone) {
    powerPips.push({
      key: "drone",
      label: t(language, "game.power.drone"),
      colorClass: getPowerIconColorClass("drone", theme),
    });
  }

  const nudgePaddle = (dir: -1 | 1) => {
    releasedRef.current = false;
    setKeyboardReleased(false);
    const g = game.current;
    if (g.mode === "paused") {
      g.mode = "playing";
      publish();
    }
    g.paddleX = stepPaddleX(g.paddleX, g.paddleW, dir, 22);
    if (g.mode === "ready") {
      const primary = g.balls[0];
      if (primary) {
        primary.x = g.paddleX + g.paddleW / 2;
      }
    }
    wakeLoopRef.current?.();
  };

  const hintText = keyboardReleased
    ? t(language, "game.hintResume")
    : hud.mode === "playing" ? t(language, "game.hintEscape") : t(language, "game.hint");

  return (
    <div className="pond-breakout w-[204px] rounded-md border border-foreground/10 bg-background/95 p-2.5 font-mono text-[10px] shadow-xs">
      <div className="flex items-center justify-between gap-2 pb-0.5 text-muted">
        <span className="truncate text-[10px] font-medium tracking-[0.02em] text-foreground/90">
          {t(language, "game.title")}
        </span>
        <button
          type="button"
          onClick={cycleFigure}
          title={figureTitle}
          aria-label={figureTitle}
          className="tactile -mx-1.5 -my-1 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-1.5 py-1 text-foreground/80 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[1px] bg-accent" />
          <span className="tabular-nums text-[9px] tracking-[0.14em]">
            {String(hud.stage + 1).padStart(2, "0")}
          </span>
        </button>
      </div>
      <div className="flex min-h-[14px] items-center justify-between gap-2 border-b border-border/45 pb-1 text-muted">
        <div className="flex items-center gap-1.5">
          {powerPips.map((pip) => (
            <PowerIcon
              key={pip.key}
              kind={pip.key}
              label={pip.label}
              className={`h-3 w-4 shrink-0 ${pip.colorClass}`}
            />
          ))}
        </div>
        <div className="flex shrink-0 items-center">
          <span className="sr-only">{`${t(language, "game.score")}: ${hud.score}`}</span>
          <span aria-hidden="true" className="tabular-nums text-[9px] tracking-[0.18em]">
            {String(hud.score).padStart(3, "0")}
          </span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label={t(language, "game.a11y")}
        aria-describedby="pond-breakout-hint"
        onPointerDown={act}
        onPointerMove={movePaddle}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={() => {
          game.current.pressed.left = false;
          game.current.pressed.right = false;
        }}
        className="mt-1.5 w-full cursor-crosshair outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <div className="mt-1.5 flex items-center justify-between gap-2 text-muted">
        <span className="sr-only" aria-live="polite">{status}</span>
        <div className="flex items-center gap-1" aria-hidden="true">
          <button
            type="button"
            tabIndex={-1}
            onClick={() => nudgePaddle(-1)}
            className="relative inline-flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-[2.5px] border border-foreground/22 border-b-[2px] bg-foreground/[0.03] text-foreground/70 transition-[transform,border-color,color,background-color] before:absolute before:-inset-1.5 before:content-[''] hover:border-foreground/45 hover:text-foreground active:translate-y-px active:border-b"
          >
            <svg viewBox="0 0 8 8" className="h-2 w-2 -translate-x-[0.5px] fill-current" aria-hidden="true">
              <path d="M5.5 1.5 2.5 4l3 2.5V1.5Z" />
            </svg>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={act}
            className={`relative inline-flex h-[18px] w-10 cursor-pointer items-center justify-center rounded-[2.5px] border border-b-[2px] transition-[transform,border-color,color,background-color] duration-200 before:absolute before:-inset-1.5 before:content-[''] active:translate-y-px active:border-b ${
              hud.mode === "ready" || hud.mode === "lost"
                ? "border-foreground/30 bg-foreground/[0.05] text-foreground/80 hover:border-accent"
                : hud.mode === "won"
                  ? "border-accent/55 bg-accent/10 text-accent"
                  : "border-foreground/15 bg-transparent text-foreground/45"
            }`}
          >
            <svg viewBox="0 0 24 6" className="h-1.5 w-5 fill-none stroke-current" strokeWidth="1.3" aria-hidden="true">
              <path d="M2 2.5v1.5h20V2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={() => nudgePaddle(1)}
            className="relative inline-flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-[2.5px] border border-foreground/22 border-b-[2px] bg-foreground/[0.03] text-foreground/70 transition-[transform,border-color,color,background-color] before:absolute before:-inset-1.5 before:content-[''] hover:border-foreground/45 hover:text-foreground active:translate-y-px active:border-b"
          >
            <svg viewBox="0 0 8 8" className="h-2 w-2 translate-x-[0.5px] fill-current" aria-hidden="true">
              <path d="M2.5 1.5 5.5 4l-3 2.5V1.5Z" />
            </svg>
          </button>
        </div>
        <span aria-hidden="true" className="text-foreground/70">
          {Array.from({ length: hud.lives }, () => "·").join("")}
        </span>
      </div>
      <p
        id="pond-breakout-hint"
        className="mt-1 text-center text-[10px] tracking-[0.04em] text-muted"
      >
        {hintText}
      </p>
    </div>
  );
}
