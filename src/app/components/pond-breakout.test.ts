import { describe, expect, it } from "vitest";
import { BREAKOUT_COLS, LEVELS } from "./PondBreakout";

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
