import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "../App";
import { t, translations } from "../i18n";
import {
  BASE_BALL_SPEED,
  BREAKOUT_COLS,
  BREAKOUT_WIDTH,
  computeLaunchVelocity,
  drawPowerCapsule,
  getBallSpeedForRound,
  getCapsuleColors,
  getPowerIconColorClass,
  LAUNCH_ANGLE_RAD,
  LEVELS,
  MAX_BALL_SPEED,
  PADDLE_TAP_STEP,
  PADDLE_W_BASE,
  PondBreakout,
  PowerIcon,
  resolveGlobalBreakoutKey,
  stepPaddleX,
} from "./PondBreakout";

function getHorizontalMargins(pattern: string[]): { left: number; right: number } {
  let minCol = BREAKOUT_COLS;
  let maxCol = -1;

  for (const row of pattern) {
    for (let col = 0; col < BREAKOUT_COLS; col += 1) {
      const ch = row[col] ?? ".";
      if (ch !== "." && ch !== " ") {
        if (col < minCol) minCol = col;
        if (col > maxCol) maxCol = col;
      }
    }
  }

  return {
    left: minCol,
    right: BREAKOUT_COLS - 1 - maxCol,
  };
}

describe("PondBreakout level centering", () => {
  it("keeps every level row at exact board column width", () => {
    for (const level of LEVELS) {
      for (const row of level) {
        expect(row.length).toBe(BREAKOUT_COLS);
      }
    }
  });

  it("centers bounded figures horizontally on the 24-column grid", () => {
    // 0: fish, 1: shark, 2: manta, 3: kraken
    for (const index of [0, 1, 2, 3]) {
      const { left, right } = getHorizontalMargins(LEVELS[index]);
      expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
    }

    // Symmetric figures (manta ray and kraken) must have identical left/right margins on every row
    for (const symmetricIndex of [2, 3]) {
      for (const row of LEVELS[symmetricIndex]) {
        expect(row).toBe([...row].reverse().join(""));
      }
    }
  });
});

describe("PondBreakout balanced physics helpers", () => {
  it("keeps initial ball speed independent of random figure and caps progression", () => {
    expect(BASE_BALL_SPEED).toBeLessThan(66);
    expect(getBallSpeedForRound(0)).toBe(BASE_BALL_SPEED);
    expect(getBallSpeedForRound(-2)).toBe(BASE_BALL_SPEED);
    expect(getBallSpeedForRound(1)).toBeGreaterThan(getBallSpeedForRound(0));
    expect(getBallSpeedForRound(50)).toBe(MAX_BALL_SPEED);
  });

  it("uses a wider base paddle and gentler upward launch angle", () => {
    expect(PADDLE_W_BASE).toBeGreaterThan(28);
    expect(LAUNCH_ANGLE_RAD).toBeLessThan(Math.PI / 3);
    const left = computeLaunchVelocity(BASE_BALL_SPEED, -1);
    const right = computeLaunchVelocity(BASE_BALL_SPEED, 1);
    expect(left.vx).toBeLessThan(0);
    expect(right.vx).toBeGreaterThan(0);
    expect(left.vy).toBeLessThan(0);
    expect(Math.abs(left.vy)).toBeGreaterThan(Math.abs(left.vx));
    expect(Math.hypot(left.vx, left.vy)).toBeCloseTo(BASE_BALL_SPEED, 6);
  });

  it("moves the paddle immediately on short arrow tap and clamps to board bounds", () => {
    expect(stepPaddleX(80, PADDLE_W_BASE, -1)).toBe(80 - PADDLE_TAP_STEP);
    expect(stepPaddleX(80, PADDLE_W_BASE, 1)).toBe(80 + PADDLE_TAP_STEP);
    expect(stepPaddleX(4, PADDLE_W_BASE, -1)).toBe(0);
    expect(stepPaddleX(BREAKOUT_WIDTH - PADDLE_W_BASE - 4, PADDLE_W_BASE, 1)).toBe(
      BREAKOUT_WIDTH - PADDLE_W_BASE,
    );
  });
});

describe("PondBreakout global keyboard guard", () => {
  const baseContext = {
    key: " ",
    repeat: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    visible: true,
    released: false,
    hasOpenDialog: false,
    activeTagName: "BODY",
    activeIsEditable: false,
    activeInsideInteractive: false,
    defaultPrevented: false,
  };

  it("accepts ArrowLeft, ArrowRight and non-repeat Space when visible and idle", () => {
    expect(resolveGlobalBreakoutKey({ ...baseContext, key: "ArrowLeft" })).toBe("left");
    expect(resolveGlobalBreakoutKey({ ...baseContext, key: "ArrowRight" })).toBe("right");
    expect(resolveGlobalBreakoutKey({ ...baseContext, key: " " })).toBe("launch");
    expect(resolveGlobalBreakoutKey({ ...baseContext, activeTagName: "MAIN" })).toBe("launch");
    expect(resolveGlobalBreakoutKey({ ...baseContext, key: " ", repeat: true })).toBeNull();
  });

  it("never captures Enter globally so links keep Enter (L-008)", () => {
    expect(resolveGlobalBreakoutKey({ ...baseContext, key: "Enter" })).toBeNull();
  });

  it("releases keyboard on Escape only when visible and no dialog is open", () => {
    expect(resolveGlobalBreakoutKey({ ...baseContext, key: "Escape" })).toBe("escape");
    expect(
      resolveGlobalBreakoutKey({ ...baseContext, key: "Escape", hasOpenDialog: true }),
    ).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, key: "Escape", visible: false })).toBeNull();
  });

  it("ignores keys when out of view, released, modified, dialog open, or on another control", () => {
    expect(resolveGlobalBreakoutKey({ ...baseContext, visible: false })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, defaultPrevented: true })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, released: true })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, hasOpenDialog: true })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, ctrlKey: true })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, metaKey: true })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, altKey: true })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, activeTagName: "A" })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, activeTagName: "BUTTON" })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, activeTagName: "INPUT" })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, activeIsEditable: true })).toBeNull();
    expect(resolveGlobalBreakoutKey({ ...baseContext, activeInsideInteractive: true })).toBeNull();
  });
});

describe("PondBreakout friendly copy and accessibility", () => {
  it("keeps game controls out of the prerendered home page", () => {
    const html = renderToStaticMarkup(createElement<{ initialPath: string }>(App, { initialPath: "/es" }));
    expect(html).toContain("Ver proyectos");
    expect(html).not.toContain('class="pond-breakout ');
  });

  it("uses friendly localized titles and removes orphaned game.optional", () => {
    expect(translations.en["game.title"]).toBe("Brick Breaker");
    expect(translations.es["game.title"]).toBe("Rompebloques");
    expect(translations.pt["game.title"]).toBe("Quebra-blocos");
    for (const lang of ["en", "es", "pt"] as const) {
      expect("game.optional" in translations[lang]).toBe(false);
    }
  });

  it("renders visible title, coherent aria-label, and hints mentioning arrows and Space", () => {
    const cases = [
      { lang: "es" as const, title: "Rompebloques", hint: "← → o Espacio", arrow: "Izquierda", space: "Espacio" },
      { lang: "en" as const, title: "Brick Breaker", hint: "← → or Space", arrow: "Left", space: "Space" },
      { lang: "pt" as const, title: "Quebra-blocos", hint: "← → ou Espaço", arrow: "Esquerda", space: "Espaço" },
    ];
    for (const c of cases) {
      const html = renderToStaticMarkup(createElement(PondBreakout, { language: c.lang, theme: "dark" }));
      expect(html).toContain(c.title);
      expect(html).toContain(c.hint);
      expect(t(c.lang, "game.a11y")).toContain(c.title);
      expect(t(c.lang, "game.a11y")).toContain(c.arrow);
      expect(t(c.lang, "game.a11y")).toContain(c.space);
      expect(t(c.lang, "game.start")).toContain(c.arrow);
      expect(t(c.lang, "game.start")).toContain(c.space);
      expect(html).not.toContain("rounded-full");
    }
  });
});

describe("PondBreakout illustrated power-up pictograms", () => {
  const createRecordingCtx = () => {
    const rects: { x: number; y: number; w: number; h: number; fill: string; alpha: number }[] = [];
    const arcs: { x: number; y: number; r: number; fill: string; alpha: number }[] = [];
    const strokes: { x: number; y: number; w: number; h: number; stroke: string }[] = [];
    const texts: string[] = [];
    let currentArc: { x: number; y: number; r: number } | null = null;
    const ctx = {
      fillStyle: "",
      strokeStyle: "",
      globalAlpha: 1,
      lineWidth: 1,
      fillRect(x: number, y: number, w: number, h: number) {
        rects.push({ x, y, w, h, fill: ctx.fillStyle, alpha: ctx.globalAlpha });
      },
      strokeRect(x: number, y: number, w: number, h: number) {
        strokes.push({ x, y, w, h, stroke: ctx.strokeStyle });
      },
      beginPath() {
        currentArc = null;
      },
      arc(x: number, y: number, r: number) {
        currentArc = { x, y, r };
      },
      fill() {
        if (currentArc) {
          arcs.push({ ...currentArc, fill: ctx.fillStyle, alpha: ctx.globalAlpha });
          currentArc = null;
        }
      },
      fillText(text: string) {
        texts.push(text);
      },
    };
    return { ctx, rects, arcs, strokes, texts };
  };

  it("draws distinct falling capsule pictograms without letter labels", () => {
    const darkColors = getCapsuleColors("dark");
    const lightColors = getCapsuleColors("light");
    expect(lightColors.multi).not.toBe(darkColors.multi);
    expect(lightColors.wide).not.toBe(darkColors.wide);
    expect(lightColors.drone).not.toBe(darkColors.drone);

    const ink = "#EDEDED";
    const multi = createRecordingCtx();
    drawPowerCapsule(multi.ctx, "multi", 50, 40, darkColors.multi, ink);
    expect(multi.texts).toEqual([]);
    const multiBalls = multi.arcs.filter((a) => a.fill === ink);
    expect(multiBalls).toHaveLength(2);
    expect(Math.abs(multiBalls[1].x - multiBalls[0].x)).toBeGreaterThan(multiBalls[0].r * 2);

    const wide = createRecordingCtx();
    drawPowerCapsule(wide.ctx, "wide", 50, 40, darkColors.wide, ink);
    expect(wide.texts).toEqual([]);
    const wideInkRects = wide.rects.filter((r) => r.fill === ink);
    expect(wideInkRects.some((r) => r.w >= 9 && r.w > r.h * 3)).toBe(true);
    expect(wideInkRects.filter((r) => r.h >= 4)).toHaveLength(2);

    const drone = createRecordingCtx();
    drawPowerCapsule(drone.ctx, "drone", 50, 40, darkColors.drone, ink);
    expect(drone.texts).toEqual([]);
    const droneInkRects = drone.rects.filter((r) => r.fill === ink);
    const wing = droneInkRects.find((r) => r.w >= 8 && r.h <= 2);
    const body = droneInkRects.find((r) => r.w <= 4 && r.h >= 2.5 && r.y >= 39);
    const pulses = droneInkRects.filter((r) => body && r.y + r.h <= body.y);
    expect(wing).toBeDefined();
    expect(body).toBeDefined();
    // Real drone emits one pulse per shot (PondBreakout.tsx:683), not a double shot.
    expect(pulses).toHaveLength(1);
  });

  it("renders accessible geometric SVG power icons for the top scoreboard", () => {
    const multiHtml = renderToStaticMarkup(
      createElement(PowerIcon, { kind: "multi", label: "2× bolas" }),
    );
    expect(multiHtml).toContain('role="img"');
    expect(multiHtml).toContain('aria-label="2× bolas"');
    expect(multiHtml).toContain("<title>2× bolas</title>");
    const circles = [...multiHtml.matchAll(/cx="([^"]+)"[^>]*r="([^"]+)"/g)].map((m) => ({
      cx: Number(m[1]),
      r: Number(m[2]),
    }));
    expect(circles).toHaveLength(2);
    expect(Math.abs(circles[1].cx - circles[0].cx)).toBeGreaterThan(circles[0].r * 2);

    const wideHtml = renderToStaticMarkup(
      createElement(PowerIcon, { kind: "wide", label: "ancha" }),
    );
    expect(wideHtml).toContain('aria-label="ancha"');
    const wideRects = [...wideHtml.matchAll(/width="([^"]+)" height="([^"]+)"/g)].map((m) => ({
      w: Number(m[1]),
      h: Number(m[2]),
    }));
    expect(wideRects.some((r) => r.w >= 12 && r.w > r.h * 3)).toBe(true);
    expect(wideRects.filter((r) => r.h >= 6)).toHaveLength(2);

    const droneHtml = renderToStaticMarkup(
      createElement(PowerIcon, { kind: "drone", label: "dron volando" }),
    );
    expect(droneHtml).toContain('aria-label="dron volando"');
    const droneRects = [...droneHtml.matchAll(/y="([^"]+)" width="([^"]+)" height="([^"]+)"/g)].map(
      (m) => ({ y: Number(m[1]), w: Number(m[2]), h: Number(m[3]) }),
    );
    const wing = droneRects.find((r) => r.w >= 12);
    const body = droneRects.find((r) => r.w >= 3 && r.w <= 5);
    const pulses = droneRects.filter((r) => body && r.y + r.h <= body.y);
    expect(wing).toBeDefined();
    expect(body).toBeDefined();
    expect(pulses).toHaveLength(1);

    expect(getPowerIconColorClass("multi", "light")).not.toBe(
      getPowerIconColorClass("multi", "dark"),
    );
    expect(getPowerIconColorClass("wide", "light")).not.toBe(
      getPowerIconColorClass("wide", "dark"),
    );
    expect(getPowerIconColorClass("drone", "light")).not.toBe(
      getPowerIconColorClass("drone", "dark"),
    );
  });
});
