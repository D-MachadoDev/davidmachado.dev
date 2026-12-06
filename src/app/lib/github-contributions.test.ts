import { describe, expect, it } from "vitest";
import { computeGitHubStats, parseGitHubContributionsHtml } from "./github-contributions";

describe("parseGitHubContributionsHtml", () => {
	it("extracts total count, tooltip counts, stats, and groups cells into ordered week columns", () => {
		const sampleHtml = `
			<h2 id="js-contribution-activity-description">1,248 contributions in the last year</h2>
			<table>
				<tr>
					<td data-date="2026-01-04" id="contribution-day-component-0-0" data-level="2"></td>
					<td data-date="2026-01-11" id="contribution-day-component-0-1" data-level="4"></td>
				</tr>
				<tr>
					<td data-date="2026-01-05" id="contribution-day-component-1-0" data-level="0"></td>
					<td data-date="2026-01-12" id="contribution-day-component-1-1" data-level="1"></td>
				</tr>
			</table>
			<tool-tip for="contribution-day-component-0-0">3 contributions on January 4th.</tool-tip>
			<tool-tip for="contribution-day-component-1-0">No contributions on January 5th.</tool-tip>
			<tool-tip for="contribution-day-component-0-1">17 contributions on January 11th.</tool-tip>
			<tool-tip for="contribution-day-component-1-1">1 contribution on January 12th.</tool-tip>
		`;

		const snapshot = parseGitHubContributionsHtml(sampleHtml, "D-MachadoDev", "2026-11-30");

		expect(snapshot.username).toBe("D-MachadoDev");
		expect(snapshot.totalContributions).toBe(1248);
		expect(snapshot.syncedAt).toBe("2026-11-30");
		expect(snapshot.weeks).toEqual([
			[
				{ date: "2026-01-04", level: 2, count: 3 },
				{ date: "2026-01-05", level: 0, count: 0 },
			],
			[
				{ date: "2026-01-11", level: 4, count: 17 },
				{ date: "2026-01-12", level: 1, count: 1 },
			],
		]);
		expect(snapshot.stats).toEqual({
			longestStreak: 2,
			activeDays: 3,
			busiestDay: { date: "2026-01-11", count: 17 },
		});
	});

	it("returns zero total and empty weeks on unmatched markup", () => {
		const snapshot = parseGitHubContributionsHtml("<div>offline</div>", "D-MachadoDev", "2026-11-30");
		expect(snapshot.totalContributions).toBe(0);
		expect(snapshot.weeks).toEqual([]);
		expect(snapshot.stats).toEqual({
			longestStreak: 0,
			activeDays: 0,
			busiestDay: null,
		});
	});
});

describe("computeGitHubStats", () => {
	it("falls back to contribution level when numeric counts are absent", () => {
		const stats = computeGitHubStats([
			[
				{ date: "2026-01-01", level: 1 },
				{ date: "2026-01-02", level: 3 },
				{ date: "2026-01-03", level: 0 },
				{ date: "2026-01-04", level: 2 },
			],
		]);

		expect(stats).toEqual({
			longestStreak: 2,
			activeDays: 3,
			busiestDay: null,
		});
	});
});
