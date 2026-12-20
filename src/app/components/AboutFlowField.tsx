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

interface FieldCell {
  px: number;
  py: number;
  h: number;
  elevationScaled: number;
  contourRange: number;
  shiftX: number;
  shiftY: number;
  contourGlyph: string;
  dotGlyph: string;
  edgeAlpha: number;
  contourFill: string;
  dotFill: string;
}

interface FieldLayout {
  cssWidth: number;
  cssHeight: number;
  fontSize: number;
  fontFamily: string;
  cells: FieldCell[];
}

const DEFAULT_PALETTE: FieldPalette = {
  accent: { r: 201, g: 166, b: 107 },
  muted: { r: 167, g: 170, b: 162 },
  foreground: { r: 241, g: 239, b: 232 },
  theme: "dark",
};

const FRAME_INTERVAL_MS = 1000 / 24;
const PHASE_PER_MS = 0.00032;
const STATIC_PHASE = 0.35;
const PHASE_PERIOD = 1;
const CONTOUR_LEVELS = 5.2;
const CONTOUR_INTERVAL = 2 / CONTOUR_LEVELS;
const MIN_CONTOUR_RANGE = 0.0012;
const FIELD_SCALE = 2.35;
const MAX_DPR = 2;

export function advancePhase(phase: number, deltaMs: number): number {
  return (phase + deltaMs * PHASE_PER_MS) % PHASE_PERIOD;
}

export function contourShift(
  elevationScaled: number,
  phase: number,
  contourRange: number,
): number | null {
  if (contourRange <= MIN_CONTOUR_RANGE) return null;
  const scaled = elevationScaled + phase;
  const signedDelta = (scaled - Math.round(scaled)) * CONTOUR_INTERVAL;
  return Math.abs(signedDelta) <= contourRange ? signedDelta : null;
}

// Eight unit directions for the gradient-noise lattice.
const SQRT1_2 = Math.SQRT1_2;
const GRADIENT_2D = [
  1,
  0,
  SQRT1_2,
  SQRT1_2,
  0,
  1,
  -SQRT1_2,
  SQRT1_2,
  -1,
  0,
  -SQRT1_2,
  -SQRT1_2,
  0,
  -1,
  SQRT1_2,
  -SQRT1_2,
];

// Rotated fractal octaves break the lattice alignment of the base noise.
const FBM_OCTAVES = [
  { cos: 1, sin: 0, freq: 1, amp: 1, ox: 0, oy: 0, seed: 101 },
  { cos: 0.8525245220595057, sin: 0.5226872289306592, freq: 2.05, amp: 0.42, ox: 9.3, oy: -5.1, seed: 138 },
  { cos: 0.4535961214255773, sin: 0.8912073600614354, freq: 4.2025, amp: 0.1764, ox: 18.6, oy: -10.2, seed: 175 },
];
const FBM_NORMALIZATION = FBM_OCTAVES.reduce((sum, octave) => sum + octave.amp, 0);

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function mixChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function quintic(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function hash2(x: number, y: number, seed: number): number {
  let h =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

// Deterministic gradient noise: no dependency, no Math.random, no time input.
function gradientNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = quintic(xf);
  const v = quintic(yf);

  const dot = (cx: number, cy: number, dx: number, dy: number): number => {
    const g = (hash2(cx, cy, seed) & 7) * 2;
    return GRADIENT_2D[g] * dx + GRADIENT_2D[g + 1] * dy;
  };

  const a = dot(xi, yi, xf, yf);
  const b = dot(xi + 1, yi, xf - 1, yf);
  const c = dot(xi, yi + 1, xf, yf - 1);
  const d = dot(xi + 1, yi + 1, xf - 1, yf - 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbmTerrain(x: number, y: number): number {
  let sum = 0;
  for (const octave of FBM_OCTAVES) {
    const rx = x * octave.cos - y * octave.sin;
    const ry = x * octave.sin + y * octave.cos;
    sum +=
      octave.amp *
      gradientNoise(rx * octave.freq + octave.ox, ry * octave.freq + octave.oy, octave.seed);
  }
  return sum / FBM_NORMALIZATION;
}

function sampleTerrain(x: number, y: number): number {
  const warpX = gradientNoise(x * 0.72 + 11.3, y * 0.72 - 4.7, 19) * 0.48;
  const warpY = gradientNoise(x * 0.72 - 7.1, y * 0.72 + 8.2, 53) * 0.48;
  return clamp(fbmTerrain(x + warpX, y + warpY) * 2.05, -1, 1);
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

function readFontFamily(): string {
  return (
    getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() ||
    'ui-monospace, "SFMono-Regular", Menlo, monospace'
  );
}

function pickContourGlyph(
  h: number,
  gx: number,
  gy: number,
  cellW: number,
  cellH: number,
): string {
  // Monospace cells are taller than they are wide: correct the gradient before
  // deriving the tangent so diagonal banks are not rendered as vertical walls.
  const tangentX = -gy;
  const tangentY = gx * (cellH / cellW);
  let angle = Math.atan2(tangentY, tangentX);
  if (angle < 0) angle += Math.PI;
  const sector = angle / Math.PI;
  if (sector < 0.125 || sector >= 0.875) {
    return h > 0.36 ? "=" : h > 0.04 ? "~" : "-";
  }
  if (sector < 0.375) return "\\";
  if (sector < 0.625) return "|";
  return "/";
}

function buildFieldLayout(
  ctx: CanvasRenderingContext2D,
  cssWidth: number,
  cssHeight: number,
  fontFamily: string,
): FieldLayout | null {
  if (cssWidth <= 0 || cssHeight <= 0) return null;

  const fontSize = cssWidth < 360 ? 10 : 11;
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  const measuredWidth = ctx.measureText("M").width;
  const cellW = Math.max(fontSize * 0.54, measuredWidth > 0 ? measuredWidth : fontSize * 0.6);
  const cellH = fontSize * 1.22;
  const cols = Math.max(12, Math.floor(cssWidth / cellW));
  const rows = Math.max(8, Math.floor(cssHeight / cellH));
  const offsetX = (cssWidth - cols * cellW) * 0.5 + cellW * 0.5;
  const offsetY = (cssHeight - rows * cellH) * 0.5 + cellH * 0.5;

  // Physical coordinates share one scale (the canvas height) so blobs stay
  // round despite the non-square character grid, then noise is sampled once.
  const sampleCols = cols + 2;
  const sampleRows = rows + 2;
  const fieldScale = FIELD_SCALE / Math.max(cssHeight, 1);
  const sampleX = new Float32Array(sampleCols);
  const sampleY = new Float32Array(sampleRows);
  for (let col = 0; col < sampleCols; col += 1) {
    const px = offsetX + (col - 1) * cellW;
    sampleX[col] = (px - cssWidth * 0.5) * fieldScale;
  }
  for (let row = 0; row < sampleRows; row += 1) {
    const py = offsetY + (row - 1) * cellH;
    sampleY[row] = (py - cssHeight * 0.5) * fieldScale;
  }

  const heights = new Float32Array(sampleCols * sampleRows);
  for (let row = 0; row < sampleRows; row += 1) {
    for (let col = 0; col < sampleCols; col += 1) {
      heights[row * sampleCols + col] = sampleTerrain(sampleX[col], sampleY[row]);
    }
  }

  const cells: FieldCell[] = [];
  for (let row = 0; row < rows; row += 1) {
    const ny = rows > 1 ? (row / (rows - 1)) * 2 - 1 : 0;
    const py = offsetY + row * cellH;
    const centerRow = row + 1;
    for (let col = 0; col < cols; col += 1) {
      const nx = cols > 1 ? (col / (cols - 1)) * 2 - 1 : 0;
      const radial = Math.hypot(nx * 0.82, ny * 0.88);
      const fade = clamp((1.02 - radial) / 0.4, 0, 1);
      const edgeAlpha = fade * fade * (3 - 2 * fade);
      if (edgeAlpha < 0.06) continue;

      const centerCol = col + 1;
      const index = centerRow * sampleCols + centerCol;
      const h = heights[index];
      const gx = (heights[index + 1] - heights[index - 1]) * 0.5;
      const gy = (heights[index + sampleCols] - heights[index - sampleCols]) * 0.5;
      const px = offsetX + col * cellW;

      // Gradient in physical pixels keeps the glyph shift glued to the real
      // contour even on tall monospace cells.
      const gradPxX = gx / cellW;
      const gradPxY = gy / cellH;
      const gradPxSq = gradPxX * gradPxX + gradPxY * gradPxY;
      const shiftX = gradPxSq > 1e-12 ? -gradPxX / gradPxSq : 0;
      const shiftY = gradPxSq > 1e-12 ? -gradPxY / gradPxSq : 0;

      const hasDot = h > -0.05 && (hash2(col + 3, row + 5, 211) & 15) === 0;

      cells.push({
        px,
        py,
        h,
        elevationScaled: ((h + 1) * 0.5) * CONTOUR_LEVELS,
        // A cell hosts a contour glyph when the nearest level crosses its square.
        contourRange: 0.5 * (Math.abs(gx) + Math.abs(gy)),
        shiftX,
        shiftY,
        contourGlyph: pickContourGlyph(h, gx, gy, cellW, cellH),
        dotGlyph: hasDot ? (h > 0.3 ? ":" : ".") : "",
        edgeAlpha,
        contourFill: "",
        dotFill: "",
      });
    }
  }

  return { cssWidth, cssHeight, fontSize, fontFamily, cells };
}

function applyPalette(layout: FieldLayout, palette: FieldPalette): void {
  const isLight = palette.theme === "light";
  for (const cell of layout.cells) {
    const elevationMix = clamp((cell.h + 0.55) / 1.25, 0, 1);
    const accentWeight = clamp(elevationMix * 1.08, 0.22, 1);

    let r = mixChannel(palette.muted.r, palette.accent.r, accentWeight);
    let g = mixChannel(palette.muted.g, palette.accent.g, accentWeight);
    let b = mixChannel(palette.muted.b, palette.accent.b, accentWeight);

    if (cell.h > 0.5) {
      const foregroundMix = isLight ? 0.34 : 0.26;
      r = mixChannel(r, palette.foreground.r, foregroundMix);
      g = mixChannel(g, palette.foreground.g, foregroundMix);
      b = mixChannel(b, palette.foreground.b, foregroundMix);
    }

    const contourAlpha = clamp(
      (isLight ? 0.58 + elevationMix * 0.38 : 0.5 + elevationMix * 0.44) * cell.edgeAlpha,
      0,
      1,
    );
    cell.contourFill = `rgba(${r}, ${g}, ${b}, ${contourAlpha.toFixed(3)})`;

    const dotWeight = elevationMix * 0.45;
    const dr = mixChannel(palette.muted.r, palette.accent.r, dotWeight);
    const dg = mixChannel(palette.muted.g, palette.accent.g, dotWeight);
    const db = mixChannel(palette.muted.b, palette.accent.b, dotWeight);
    const dotAlpha = clamp((isLight ? 0.3 : 0.22) * cell.edgeAlpha, 0, 1);
    cell.dotFill = `rgba(${dr}, ${dg}, ${db}, ${dotAlpha.toFixed(3)})`;
  }
}

function drawField(
  ctx: CanvasRenderingContext2D,
  layout: FieldLayout,
  phase: number,
): void {
  ctx.clearRect(0, 0, layout.cssWidth, layout.cssHeight);
  if (layout.cells.length === 0) return;

  ctx.font = `400 ${layout.fontSize}px ${layout.fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const cell of layout.cells) {
    const signedDelta = contourShift(cell.elevationScaled, phase, cell.contourRange);
    if (signedDelta !== null) {
      ctx.fillStyle = cell.contourFill;
      ctx.fillText(
        cell.contourGlyph,
        cell.px + signedDelta * cell.shiftX,
        cell.py + signedDelta * cell.shiftY,
      );
    } else if (cell.dotGlyph) {
      ctx.fillStyle = cell.dotFill;
      ctx.fillText(cell.dotGlyph, cell.px, cell.py);
    }
  }
}

function isInViewport(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  const viewWidth = window.innerWidth || document.documentElement.clientWidth;
  const viewHeight = window.innerHeight || document.documentElement.clientHeight;
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.top < viewHeight &&
    rect.right > 0 &&
    rect.left < viewWidth
  );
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
    let fontFamily = readFontFamily();
    let layout: FieldLayout | null = null;
    let visible = isInViewport(container);
    let reduced = motionQuery?.matches ?? false;
    let rafId: number | null = null;
    let lastFrameMs = 0;
    let phase = STATIC_PHASE;
    let active = true;

    const canAnimate = () =>
      !reduced &&
      visible &&
      !document.hidden &&
      layout !== null &&
      layout.cells.length > 0;

    const syncDataset = () => {
      canvas.dataset.theme = palette.theme;
      canvas.dataset.reducedMotion = String(reduced);
      canvas.dataset.animating = String(canAnimate());
    };

    const draw = (drawPhase: number) => {
      if (!layout) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      drawField(ctx, layout, drawPhase);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (!canAnimate()) {
        syncDataset();
        return;
      }
      if (now - lastFrameMs >= FRAME_INTERVAL_MS) {
        const delta = Math.min(now - lastFrameMs, 100);
        lastFrameMs = now;
        phase = advancePhase(phase, delta);
        draw(phase);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || !canAnimate()) return;
      lastFrameMs = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      syncDataset();
      if (reduced) {
        stopLoop();
        phase = STATIC_PHASE;
        if (visible && !document.hidden) draw(STATIC_PHASE);
        return;
      }
      if (!visible || document.hidden) {
        stopLoop();
        return;
      }
      startLoop();
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const cssWidth = Math.max(0, Math.round(rect.width));
      const cssHeight = Math.max(0, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const targetWidth = Math.round(cssWidth * dpr);
      const targetHeight = Math.round(cssHeight * dpr);
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      layout = buildFieldLayout(ctx, cssWidth, cssHeight, fontFamily);
      if (layout) applyPalette(layout, palette);
      syncDataset();
      draw(reduced ? STATIC_PHASE : phase);
      syncLoop();
    };

    const refreshStyles = () => {
      palette = readPalette();
      const nextFontFamily = readFontFamily();
      if (nextFontFamily !== fontFamily) {
        fontFamily = nextFontFamily;
        resize();
        return;
      }
      if (layout) {
        applyPalette(layout, palette);
        draw(reduced ? STATIC_PHASE : phase);
      }
      syncDataset();
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            const entry = entries[entries.length - 1];
            if (!entry) return;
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
      if (reduced) phase = STATIC_PHASE;
      syncLoop();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery?.addEventListener("change", handleMotionChange);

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
