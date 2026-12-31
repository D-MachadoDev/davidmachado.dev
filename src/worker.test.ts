import { describe, expect, it, vi } from "vitest";
import wranglerRaw from "../wrangler.jsonc?raw";
import { projects } from "./app/data/projects";
import worker from "./worker";

describe("worker routing", () => {
	it.each(["/", "/about", "/es/projects", "/videos/clip.mp4"])("passes %s to assets", async (path) => {
		const fetch = vi.fn(async (_request: Request) => new Response("asset"));
		const response = await worker.fetch(new Request(`https://example.test${path}`), { ASSETS: { fetch } });
		expect(response.status).toBe(200);
		expect(new URL(fetch.mock.calls[0][0].url).pathname).toBe(path);
	});
	it("routes every project catalog entry to assets in English and Spanish", async () => {
		for (const project of projects) {
			for (const path of [`/projects/${project.id}`, `/es/projects/${project.id}`]) {
				const fetch = vi.fn(async (_request: Request) => new Response("asset"));
				const response = await worker.fetch(new Request(`https://example.test${path}`), { ASSETS: { fetch } });
				expect(response.status, path).toBe(200);
				expect(new URL(fetch.mock.calls[0][0].url).pathname).toBe(path);
			}
		}
	});
	it("returns the 404 asset for an unknown route", async () => {
		const fetch = vi.fn(async (_request: Request) => new Response("missing"));
		const response = await worker.fetch(new Request("https://example.test/unknown"), { ASSETS: { fetch } });
		expect(response.status).toBe(404);
		expect(new URL(fetch.mock.calls[0][0].url).pathname).toBe("/404.html");
	});
	it.each(["/es/missing", "/es/nested/missing", "/projects/missing-project", "/es/projects/missing-project"])("uses the localized 404 asset for %s", async (path) => {
		const fetch = vi.fn(async (_request: Request) => new Response("missing"));
		const response = await worker.fetch(new Request(`https://example.test${path}`), { ASSETS: { fetch } });
		expect(response.status).toBe(404);
		expect(new URL(fetch.mock.calls[0][0].url).pathname).toBe(path.startsWith("/es/") ? "/es/404.html" : "/404.html");
	});
	it("forwards HEAD to assets", async () => {
		const fetch = vi.fn(async (_request: Request) => new Response(null));
		const response = await worker.fetch(new Request("https://example.test/about", { method: "HEAD" }), { ASSETS: { fetch } });
		expect(response.status).toBe(200);
		expect(fetch.mock.calls[0][0].method).toBe("HEAD");
	});
	it("handles API requests without forwarding to assets", async () => {
		const fetch = vi.fn(async (_request: Request) => new Response("asset"));
		const response = await worker.fetch(new Request("https://example.test/api/spotify"), { ASSETS: { fetch } });
		expect(await response.json()).toEqual({ status: "unavailable", isPlaying: false });
		expect(fetch).not.toHaveBeenCalled();
	});
	it("handles HEAD for an API route without forwarding to assets", async () => {
		const fetch = vi.fn(async (_request: Request) => new Response("asset"));
		const response = await worker.fetch(new Request("https://example.test/api/spotify", { method: "HEAD" }), { ASSETS: { fetch } });
		expect(response.status).toBe(200);
		expect(fetch).not.toHaveBeenCalled();
	});
	it.each([
		["/projects/ordertaller", "/projects/roda"],
		["/projects/ordertaller/", "/projects/roda"],
		["/es/projects/ordertaller", "/es/projects/roda"],
		["/es/projects/ordertaller?ref=cv", "/es/projects/roda?ref=cv"],
	])("redirects legacy route %s with 301 to %s", async (from, to) => {
		const fetch = vi.fn(async (_request: Request) => new Response("asset"));
		const response = await worker.fetch(new Request(`https://example.test${from}`), { ASSETS: { fetch } });
		expect(response.status).toBe(301);
		expect(response.headers.get("location")).toBe(`https://example.test${to}`);
		expect(fetch).not.toHaveBeenCalled();
	});
	it("configures wrangler run_worker_first for API and legacy redirect routes", () => {
		const wrangler = JSON.parse(wranglerRaw) as {
			assets?: { run_worker_first?: string[] };
		};
		const routes = wrangler.assets?.run_worker_first ?? [];
		expect(routes).toContain("/api/*");
		expect(routes).toContain("/projects/ordertaller");
		expect(routes).toContain("/projects/ordertaller/");
		expect(routes).toContain("/es/projects/ordertaller");
		expect(routes).toContain("/es/projects/ordertaller/");
	});

});
