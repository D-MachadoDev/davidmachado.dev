import { describe, expect, it, vi } from "vitest";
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

});
