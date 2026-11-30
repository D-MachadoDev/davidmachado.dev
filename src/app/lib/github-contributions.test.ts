import { describe, expect, it } from "vitest";
import { parseGitHubContributionsHtml } from "./github-contributions";

describe("parseGitHubContributionsHtml", () => {
	it("extracts total count and groups contribution cells into ordered week columns", () => {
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
		`;

		const snapshot = parseGitHubContributionsHtml(sampleHtml, "D-MachadoDev", "2026-11-30");

		expect(snapshot.username).toBe("D-MachadoDev");
		expect(snapshot.totalContributions).toBe(1248);
		expect(snapshot.syncedAt).toBe("2026-11-30");
		expect(snapshot.weeks).toEqual([
			[
				{ date: "2026-01-04", level: 2 },
				{ date: "2026-01-05", level: 0 },
			],
			[
				{ date: "2026-01-11", level: 4 },
				{ date: "2026-01-12", level: 1 },
			],
		]);
	});

	it("returns zero total and empty weeks on unmatched markup", () => {
		const snapshot = parseGitHubContributionsHtml("<div>offline</div>", "D-MachadoDev", "2026-11-30");
		expect(snapshot.totalContributions).toBe(0);
		expect(snapshot.weeks).toEqual([]);
	});
});
