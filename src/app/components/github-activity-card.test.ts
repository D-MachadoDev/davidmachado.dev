import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { fetchLiveGitHubActivity, GitHubActivityCard } from "./GitHubActivityCard";
import type { GitHubActivitySnapshot } from "../lib/github-contributions";

const sampleSnapshot: GitHubActivitySnapshot = {
	username: "D-MachadoDev",
	totalContributions: 42,
	syncedAt: "2026-12-06",
	weeks: [[{ date: "2026-12-06", level: 2, count: 4 }]],
};

describe("fetchLiveGitHubActivity", () => {
	it("treats non-JSON text/html SPA fallback as unavailable without error", async () => {
		const mockFetch: typeof fetch = async () =>
			new Response("<!doctype html><html><body>SPA</body></html>", {
				status: 200,
				headers: { "content-type": "text/html; charset=utf-8" },
			});

		const result = await fetchLiveGitHubActivity(mockFetch);
		expect(result).toEqual({ status: "unavailable" });
	});

	it("treats non-JSON 404 static host fallback as unavailable without error", async () => {
		const mockFetch: typeof fetch = async () =>
			new Response("Not found", {
				status: 404,
				headers: { "content-type": "text/html" },
			});

		const result = await fetchLiveGitHubActivity(mockFetch);
		expect(result).toEqual({ status: "unavailable" });
	});

	it("returns error when JSON API responds with non-ok status", async () => {
		const mockFetch: typeof fetch = async () =>
			new Response(JSON.stringify({ error: "Upstream failed" }), {
				status: 502,
				headers: { "content-type": "application/json" },
			});

		const result = await fetchLiveGitHubActivity(mockFetch);
		expect(result).toEqual({
			status: "error",
			message: "GitHub API responded 502",
		});
	});

	it("returns error when fetch throws a network error", async () => {
		const mockFetch: typeof fetch = async () => {
			throw new Error("Network down");
		};

		const result = await fetchLiveGitHubActivity(mockFetch);
		expect(result).toEqual({
			status: "error",
			message: "Network down",
		});
	});

	it("returns live snapshot when JSON API responds with valid weeks", async () => {
		const mockFetch: typeof fetch = async () =>
			new Response(JSON.stringify(sampleSnapshot), {
				status: 200,
				headers: { "content-type": "application/json; charset=utf-8" },
			});

		const result = await fetchLiveGitHubActivity(mockFetch);
		expect(result).toEqual({
			status: "live",
			snapshot: sampleSnapshot,
		});
	});
});

describe("GitHubActivityCard", () => {
	it("renders bundled snapshot without error banner or Retry button before live sync", () => {
		const html = renderToString(createElement(GitHubActivityCard, { language: "en" }));
		expect(html).not.toContain("Live sync failed");
		expect(html).not.toContain("Expected JSON from GitHub API");
		expect(html).not.toContain(">Retry<");
		expect(html).toContain("Synced");
		expect(html).toContain("Less");
		expect(html).toContain("More");
	});

	it("uses role=group on the contribution grid and accessible button attributes with WCAG contrast classes", () => {
		const html = renderToString(createElement(GitHubActivityCard, { language: "en" }));
		expect(html).toContain('role="group"');
		expect(html).not.toContain('role="img"');

		const dayButtons = html.match(/<button\b[^>]*title="[^"]*contribution[^"]*"[^>]*>/g) ?? [];
		expect(dayButtons.length).toBeGreaterThan(0);
		for (const btn of dayButtons) {
			expect(btn).toContain('type="button"');
			expect(btn).toContain("appearance-none border-0 p-0 m-0");
			expect(btn).not.toContain("bg-transparent");
			expect(btn).toContain("size-[24px]");
			expect(btn).toMatch(/aria-label="\d+ contributions? · \d{4}-\d{2}-\d{2}"/);
		}
		expect(html).toContain("inline-flex min-w-0 items-center gap-2 tabular-nums");

		expect(html).toContain("bg-emerald-700");
		expect(html).toContain("dark:bg-emerald-700");
		expect(html).toContain("text-emerald-950 dark:text-emerald-100");
		expect(html).toContain("text-emerald-950 dark:text-emerald-50");
		expect(html).toContain("text-white dark:text-emerald-950");
		expect(html).toMatch(/aria-label="0 contributions · \d{4}-\d{2}-\d{2}"[^>]*><\/button>/);
	});
});
