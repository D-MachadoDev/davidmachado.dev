import { describe, expect, it } from "vitest";
import { advancePhase, contourShift } from "./AboutFlowField";

const FRAME_MS = 1000 / 24;
const PHASE_PER_MS = 0.00032;
const MAX_VISIBLE_SHIFT_STEP = 0.02;
const CONTOUR_RANGES = [0.05, 0.12, 0.18];
const ELEVATIONS = [0, 0.5, 1.2, 3, 5];

describe("AboutFlowField phase wrap", () => {
  it("wraps at the one-level drawing period", () => {
    const next = advancePhase(0.99, FRAME_MS);
    expect(next).toBeGreaterThanOrEqual(0);
    expect(next).toBeLessThan(1);
    expect(next).toBeCloseTo(0.99 + FRAME_MS * PHASE_PER_MS - 1, 10);
  });

  it("keeps the phase inside one drawing period across many cycles", () => {
    let phase = 0.35;
    for (let frame = 0; frame < 1200; frame += 1) {
      phase = advancePhase(phase, FRAME_MS);
      expect(phase).toBeGreaterThanOrEqual(0);
      expect(phase).toBeLessThan(1);
    }
  });

  it("keeps drawn contours continuous across many phase cycles", () => {
    let phase = 0.35;
    const previous = new Map<string, number>();

    for (let frame = 0; frame < 1200; frame += 1) {
      phase = advancePhase(phase, FRAME_MS);
      for (const elevation of ELEVATIONS) {
        for (const range of CONTOUR_RANGES) {
          const shift = contourShift(elevation, phase, range);
          const key = `${elevation}:${range}`;
          const before = previous.get(key);

          if (shift !== null && before !== undefined) {
            expect(Math.abs(shift - before)).toBeLessThan(MAX_VISIBLE_SHIFT_STEP);
          }

          if (shift === null) {
            previous.delete(key);
          } else {
            previous.set(key, shift);
          }
        }
      }
    }
  });

  it("keeps drawn contours continuous at the drawing-period boundary", () => {
    for (const elevation of ELEVATIONS) {
      for (const range of CONTOUR_RANGES) {
        const before = contourShift(elevation, 0.999, range);
        const after = contourShift(elevation, 0, range);
        if (before !== null && after !== null) {
          expect(Math.abs(after - before)).toBeLessThan(MAX_VISIBLE_SHIFT_STEP);
        }
      }
    }
  });
});
