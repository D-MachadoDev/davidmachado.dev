import { useEffect, useRef } from "react";

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

interface FieldPalette {
  accent: RgbColor;
  muted: RgbColor;
  foreground: RgbColor;
  theme: string;
}

const DEFAULT_PALETTE: FieldPalette = {
  accent: { r: 201, g: 166, b: 107 },
  muted: { r: 167, g: 170, b: 162 },
  foreground: { r: 241, g: 239, b: 232 },
  theme: "dark",
};

const FRAME_INTERVAL_MS = 1000 / 24;
const TIME_SCALE = 0.00038;
const STATIC_TIME = 1.65;
const CONTOUR_LEVELS = 5.2;
const GRAD_EPS = 0.04;
const MAX_DPR = 2;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function mixChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function parseCssColor(raw: string, fallback: RgbColor): RgbColor {
  const value = raw.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3) {
      return {
        r: Number.parseInt(hex[0] + hex[0], 16),
        g: Number.parseInt(hex[1] + hex[1], 16),
        b: Number.parseInt(hex[2] + hex[2], 16),
      };
    }
    return {
      r: Number.parseInt(hex.slice(0, 2), 16),
      g: Number.parseInt(hex.slice(2, 4), 16),
      b: Number.parseInt(hex.slice(4, 6), 16),
    };
  }
  const rgbMatch = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(value);
  if (rgbMatch) {
    return {
      r: clamp(Number(rgbMatch[1]), 0, 255),
      g: clamp(Number(rgbMatch[2]), 0, 255),
      b: clamp(Number(rgbMatch[3]), 0, 255),
    };
  }
  return fallback;
}

function readPalette(): FieldPalette {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const theme = root.dataset.theme === "light" ? "light" : "dark";
  return {
    accent: parseCssColor(styles.getPropertyValue("--accent"), DEFAULT_PALETTE.accent),
    muted: parseCssColor(styles.getPropertyValue("--muted"), DEFAULT_PALETTE.muted),
    foreground: parseCssColor(styles.getPropertyValue("--foreground"), DEFAULT_PALETTE.foreground),
    theme,
  };
}

function sampleField(x: number, y: number, t: number): number {
  const wx =
    x +
    0.36 * Math.sin(y * 1.42 + t * 0.62) +
    0.16 * Math.cos((x - y) * 1.08 - t * 0.34);
  const wy =
    y +
    0.34 * Math.cos(x * 1.32 - t * 0.54) +
    0.16 * Math.sin((x + y) * 1.04 + t * 0.38);

  const primary = Math.sin(wx * 2.15 + t * 0.42) * Math.cos(wy * 1.82 - t * 0.32);
  const ridge = Math.cos((wx * 1.45 - wy * 1.65) * 1.12 + t * 0.35);
  const basin = Math.sin(Math.hypot(wx - 0.18, wy + 0.06) * 3.05 - t * 0.58);
  return 0.52 * primary + 0.32 * ridge + 0.16 * basin;
}

function pickContourGlyph(
  gx: number,
  gy: number,
  elevation: number,
  lineDist: number,
  isLight: boolean,
): { glyph: string; tier: "contour" | "shoulder" | "stipple" } | null {
  const gradMag = Math.hypot(gx, gy);
  const contourHalfWidth = isLight ? 0.048 : 0.046;
  if (lineDist < contourHalfWidth) {
    if (gradMag < 0.22) return { glyph: "+", tier: "contour" };
    // Tangent along the level set is perpendicular to the elevation gradient.
    let angle = Math.atan2(gx, -gy);
    if (angle < 0) angle += Math.PI;
    const sector = angle / Math.PI;
    if (sector < 0.14 || sector >= 0.86) {
      return { glyph: elevation > 0.44 ? "=" : elevation > 0.12 ? "~" : "-", tier: "contour" };
    }
    if (sector < 0.36) return { glyph: "\\", tier: "contour" };
    if (sector < 0.64) return { glyph: "|", tier: "contour" };
    return { glyph: "/", tier: "contour" };
  }
  if (lineDist < contourHalfWidth * 2.15 && elevation > -0.18) {
    return { glyph: elevation > 0.3 ? ":" : ".", tier: "shoulder" };
  }
  if (elevation > 0.48 && lineDist < contourHalfWidth * 3.4) {
    return { glyph: ".", tier: "stipple" };
  }
  return null;
}

function drawFlowField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  palette: FieldPalette,
  fontFamily: string,
): void {
  ctx.clearRect(0, 0, width, height);
  if (width <= 0 || height <= 0) return;

  const fontSize = width < 360 ? 10 : 11;
  const cellW = fontSize * 0.68;
  const cellH = fontSize * 1.2;
  const cols = Math.max(12, Math.floor(width / cellW));
  const rows = Math.max(8, Math.floor(height / cellH));
  const offsetX = (width - cols * cellW) * 0.5 + cellW * 0.5;
  const offsetY = (height - rows * cellH) * 0.5 + cellH * 0.5;
  const aspect = width / Math.max(height, 1);

  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const isLight = palette.theme === "light";

  for (let row = 0; row < rows; row += 1) {
    const ny = rows > 1 ? (row / (rows - 1)) * 2 - 1 : 0;
    const y = ny * 1.15;
    const py = offsetY + row * cellH;

    for (let col = 0; col < cols; col += 1) {
      const nx = cols > 1 ? (col / (cols - 1)) * 2 - 1 : 0;
      const radial = Math.hypot(nx * 0.9, ny * 1.12);
      const fade = clamp((1.08 - radial) / 0.54, 0, 1);
      const edgeAlpha = fade * fade * (3 - 2 * fade);
      if (edgeAlpha < 0.08) continue;

      const x = nx * aspect * 0.92;
      const h = sampleField(x, y, time);
      const scaled = (h + 1) * 0.5 * CONTOUR_LEVELS;
      const frac = scaled - Math.floor(scaled);
      const dist = Math.min(frac, 1 - frac);

      const gx = (sampleField(x + GRAD_EPS, y, time) - sampleField(x - GRAD_EPS, y, time)) / (2 * GRAD_EPS);
      const gy = (sampleField(x, y + GRAD_EPS, time) - sampleField(x, y - GRAD_EPS, time)) / (2 * GRAD_EPS);
      // Convert value-space distance to uniform geometric distance so contours stay 1-glyph thin.
      const gradMag = Math.hypot(gx, gy);
      const lineDist = (dist * (2 / CONTOUR_LEVELS)) / Math.max(gradMag, 0.36);

      const pick = pickContourGlyph(gx, gy, h, lineDist, isLight);
      if (!pick) continue;

      const elevationMix = clamp((h + 0.55) / 1.25, 0, 1);
      const onContour = pick.tier === "contour";
      const accentWeight = onContour ? clamp(elevationMix * 1.08, 0.22, 1) : elevationMix * 0.45;

      let r = mixChannel(palette.muted.r, palette.accent.r, accentWeight);
      let g = mixChannel(palette.muted.g, palette.accent.g, accentWeight);
      let b = mixChannel(palette.muted.b, palette.accent.b, accentWeight);

      if (onContour && h > 0.5) {
        r = mixChannel(r, palette.foreground.r, isLight ? 0.34 : 0.26);
        g = mixChannel(g, palette.foreground.g, isLight ? 0.34 : 0.26);
        b = mixChannel(b, palette.foreground.b, isLight ? 0.34 : 0.26);
      }

      const baseAlpha = onContour
        ? isLight
          ? 0.56 + elevationMix * 0.38
          : 0.46 + elevationMix * 0.46
        : pick.tier === "shoulder"
          ? isLight
            ? 0.32 + elevationMix * 0.22
            : 0.24 + elevationMix * 0.22
          : isLight
            ? 0.24
            : 0.18;

      const alpha = clamp(baseAlpha * edgeAlpha, 0, 1);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.fillText(pick.glyph, offsetX + col * cellW, py);
    }
  }
}

export function AboutFlowField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let palette = readPalette();
    let fontFamily =
      getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() ||
      'ui-monospace, "SFMono-Regular", Menlo, monospace';
    let cssWidth = 0;
    let cssHeight = 0;
    let visible = true;
    let reduced = motionQuery?.matches ?? false;
    let rafId: number | null = null;
    let lastDrawMs = 0;
    let simTime = STATIC_TIME;
    let lastTickMs = performance.now();

    const syncDataset = () => {
      canvas.dataset.theme = palette.theme;
      canvas.dataset.reducedMotion = String(reduced);
      canvas.dataset.animating = String(!reduced && visible && !document.hidden);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      cssWidth = Math.max(0, Math.round(rect.width));
      cssHeight = Math.max(0, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const targetW = Math.round(cssWidth * dpr);
      const targetH = Math.round(cssHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (time: number) => {
      drawFlowField(ctx, cssWidth, cssHeight, time, palette, fontFamily);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (reduced || !visible || document.hidden) {
        syncDataset();
        return;
      }
      const delta = Math.min(now - lastTickMs, 100);
      lastTickMs = now;
      simTime += delta * TIME_SCALE;

      if (now - lastDrawMs >= FRAME_INTERVAL_MS) {
        lastDrawMs = now;
        render(simTime);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      syncDataset();
      if (reduced) {
        stopLoop();
        render(STATIC_TIME);
        return;
      }
      if (!visible || document.hidden) {
        stopLoop();
        return;
      }
      if (rafId === null) {
        lastTickMs = performance.now();
        lastDrawMs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const refreshStyles = () => {
      palette = readPalette();
      fontFamily =
        getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() ||
        'ui-monospace, "SFMono-Regular", Menlo, monospace';
      syncDataset();
      render(reduced ? STATIC_TIME : simTime);
    };

    resize();
    syncDataset();
    render(reduced ? STATIC_TIME : simTime);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            render(reduced ? STATIC_TIME : simTime);
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncLoop();
          })
        : null;
    intersectionObserver?.observe(container);

    const themeObserver = new MutationObserver(() => {
      refreshStyles();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    const handleVisibility = () => {
      syncLoop();
    };
    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      syncLoop();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery?.addEventListener("change", handleMotionChange);

    let active = true;
    document.fonts?.ready.then(() => {
      if (!active) return;
      refreshStyles();
    });

    syncLoop();

    return () => {
      active = false;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery?.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="about-flow-field relative my-2 h-44 w-full overflow-hidden sm:h-52 md:h-60"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
