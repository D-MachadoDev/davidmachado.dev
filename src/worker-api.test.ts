import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	handleApiRequest,
	handleGitHubRequest,
	handleSpotifyRequest,
	resetSpotifyTokenCache,
} from "./worker-api";

describe("worker API routes", () => {
	beforeEach(() => {
		resetSpotifyTokenCache();
	});
	it("returns unavailable when Spotify credentials are not configured", async () => {
		const res = await handleSpotifyRequest({});
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ status: "unavailable", isPlaying: false });
	});

	it("returns currently playing track from Spotify when active", async () => {
		const mockFetch: typeof fetch = async (input) => {
			const url = String(input);
			if (url.includes("accounts.spotify.com/api/token")) {
				return new Response(JSON.stringify({ access_token: "tok_123" }), { status: 200 });
			}
			if (url.includes("/currently-playing")) {
				return new Response(
					JSON.stringify({
						is_playing: true,
						item: {
							name: "Nude",
							artists: [{ name: "Radiohead" }],
							album: { name: "In Rainbows", images: [{ url: "https://img/cover.jpg" }] },
							external_urls: { spotify: "https://open.spotify.com/track/123" },
						},
					}),
					{ status: 200 },
				);
			}
			return new Response("", { status: 404 });
		};

		const res = await handleSpotifyRequest(
			{
				SPOTIFY_CLIENT_ID: "id",
				SPOTIFY_CLIENT_SECRET: "secret",
				SPOTIFY_REFRESH_TOKEN: "refresh",
			},
			mockFetch,
		);

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({
			status: "playing",
			isPlaying: true,
			title: "Nude",
			artist: "Radiohead",
			album: "In Rainbows",
			albumImageUrl: "https://img/cover.jpg",
			spotifyUrl: "https://open.spotify.com/track/123",
		});
	});

	it("falls back to recently-played when nothing is currently playing", async () => {
		const mockFetch: typeof fetch = async (input) => {
			const url = String(input);
			if (url.includes("accounts.spotify.com/api/token")) {
				return new Response(JSON.stringify({ access_token: "tok_123" }), { status: 200 });
			}
			if (url.includes("/currently-playing")) {
				return new Response(null, { status: 204 });
			}
			if (url.includes("/recently-played")) {
				return new Response(
					JSON.stringify({
						items: [
							{
								played_at: "2026-12-03T18:00:00Z",
								track: {
									name: "Veezha Veera",
									artists: [{ name: "Sai Abhyankkar" }, { name: "Tippu" }],
									album: { name: "Single", images: [{ url: "https://img/last.jpg" }] },
									external_urls: { spotify: "https://open.spotify.com/track/456" },
								},
							},
						],
					}),
					{ status: 200 },
				);
			}
			return new Response("", { status: 404 });
		};

		const res = await handleSpotifyRequest(
			{
				SPOTIFY_CLIENT_ID: "id",
				SPOTIFY_CLIENT_SECRET: "secret",
				SPOTIFY_REFRESH_TOKEN: "refresh",
			},
			mockFetch,
		);

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({
			status: "last_played",
			isPlaying: false,
			title: "Veezha Veera",
			artist: "Sai Abhyankkar, Tippu",
			album: "Single",
			albumImageUrl: "https://img/last.jpg",
			spotifyUrl: "https://open.spotify.com/track/456",
			playedAt: "2026-12-03T18:00:00Z",
		});
	});

	it("parses GitHub contribution HTML and computes stats on /api/github", async () => {
		const mockFetch: typeof fetch = async () =>
			new Response(
				`
					<h2>42 contributions in the last year</h2>
					<table>
						<tr>
							<td data-date="2026-12-01" id="contribution-day-component-0-0" data-level="2"></td>
							<td data-date="2026-12-02" id="contribution-day-component-1-0" data-level="4"></td>
						</tr>
					</table>
					<tool-tip for="contribution-day-component-0-0">4 contributions on Dec 1.</tool-tip>
					<tool-tip for="contribution-day-component-1-0">12 contributions on Dec 2.</tool-tip>
				`,
				{ status: 200 },
			);

		const res = await handleGitHubRequest({ GITHUB_USERNAME: "D-MachadoDev" }, mockFetch);
		expect(res.status).toBe(200);
		const data = (await res.json()) as {
			username: string;
			totalContributions: number;
			stats: { longestStreak: number; activeDays: number; busiestDay: { date: string; count: number } };
		};
		expect(data.username).toBe("D-MachadoDev");
		expect(data.totalContributions).toBe(42);
		expect(data.stats).toEqual({
			longestStreak: 2,
			activeDays: 2,
			busiestDay: { date: "2026-12-02", count: 12 },
		});
		expect(res.headers.get("access-control-allow-origin")).toBe("*");
	});

	it("rejects non-GET requests on /api/* and passes non-API routes through", async () => {
		const postRes = await handleApiRequest(
			new Request("https://davidmachado.dev/api/spotify", { method: "POST" }),
			{},
		);
		expect(postRes?.status).toBe(405);

		const pageRes = await handleApiRequest(new Request("https://davidmachado.dev/about"), {});
		expect(pageRes).toBeNull();
	});

	it("handles CORS preflight OPTIONS with 204 and CORS headers", async () => {
		const optionsRes = await handleApiRequest(
			new Request("https://davidmachado.dev/api/github", { method: "OPTIONS" }),
			{},
		);
		expect(optionsRes?.status).toBe(204);
		expect(optionsRes?.headers.get("access-control-allow-origin")).toBe("*");
		expect(optionsRes?.headers.get("access-control-allow-methods")).toContain("GET");
		expect(optionsRes?.headers.get("access-control-allow-headers")).toContain("Content-Type");
	});

	it("accepts HEAD on /api/github via handleApiRequest", async () => {
		const mockFetch: typeof fetch = async () =>
			new Response(
				`
					<h2>10 contributions in the last year</h2>
					<table><tr><td data-date="2026-12-01" id="contribution-day-component-0-0" data-level="1"></td></tr></table>
					<tool-tip for="contribution-day-component-0-0">10 contributions on Dec 1.</tool-tip>
				`,
				{ status: 200 },
			);
		const headRes = await handleApiRequest(
			new Request("https://davidmachado.dev/api/github", { method: "HEAD" }),
			{},
			mockFetch,
		);
		expect(headRes?.status).toBe(200);
		expect(headRes?.headers.get("content-type")).toContain("application/json");
	});

	it("caches the Spotify access token across warm requests and refreshes after TTL", async () => {
		vi.useFakeTimers();
		try {
			vi.setSystemTime(new Date("2026-12-09T00:00:00Z"));
			let tokenCalls = 0;
			let playerCalls = 0;

			const mockFetch: typeof fetch = async (input) => {
				const url = String(input);
				if (url.includes("accounts.spotify.com/api/token")) {
					tokenCalls += 1;
					return new Response(
						JSON.stringify({ access_token: `tok_${tokenCalls}`, expires_in: 120 }),
						{ status: 200 },
					);
				}
				if (url.includes("/currently-playing")) {
					playerCalls += 1;
					return new Response(
						JSON.stringify({
							is_playing: true,
							item: {
								name: "Nude",
								artists: [{ name: "Radiohead" }],
								album: { name: "In Rainbows", images: [] },
								external_urls: { spotify: "https://open.spotify.com/track/123" },
							},
						}),
						{ status: 200 },
					);
				}
				return new Response("", { status: 404 });
			};

			const env = {
				SPOTIFY_CLIENT_ID: "id",
				SPOTIFY_CLIENT_SECRET: "secret",
				SPOTIFY_REFRESH_TOKEN: "refresh",
			};

			await handleSpotifyRequest(env, mockFetch);
			await handleSpotifyRequest(env, mockFetch);
			expect(tokenCalls).toBe(1);
			expect(playerCalls).toBe(2);

			// TTL is expires_in (120s) - 60s buffer = 60s; advance past expiry.
			vi.advanceTimersByTime(61_000);
			await handleSpotifyRequest(env, mockFetch);
			expect(tokenCalls).toBe(2);
			expect(playerCalls).toBe(3);
		} finally {
			vi.useRealTimers();
		}
	});
});

describe("upstream resilience", () => {
	beforeEach(() => resetSpotifyTokenCache());
	const env = { SPOTIFY_CLIENT_ID: "id", SPOTIFY_CLIENT_SECRET: "secret", SPOTIFY_REFRESH_TOKEN: "refresh" };
	it.each(["currently-playing", "recently-played"])("refreshes once when %s returns 401", async (failedRoute) => {
		let tokens = 0;
		const auth: string[] = [];
		let rejected = false;
		const mockFetch: typeof fetch = async (input, init) => {
			const url = String(input);
			if (url.includes("accounts.spotify.com")) return Response.json({ access_token: `token-${++tokens}` });
			const authorization = new Headers(init?.headers).get("Authorization") ?? "";
			auth.push(authorization);
			if (url.includes(failedRoute) && !rejected) { rejected = true; return new Response(null, { status: 401 }); }
			if (url.includes("currently-playing")) return new Response(null, { status: 204 });
			return Response.json({ items: [{ track: { name: "Example" } }] });
		};
		const response = await handleSpotifyRequest(env, mockFetch);
		expect((await response.json()).status).toBe("last_played");
		expect(tokens).toBe(2);
		const firstNew = auth.indexOf("Bearer token-2");
		expect(firstNew).toBeGreaterThan(-1);
		expect(auth.slice(firstNew)).not.toContain("Bearer token-1");
	});
	it("stops after a second 401", async () => {
		let tokens = 0;
		let requests = 0;
		const mockFetch: typeof fetch = async (input) => {
			if (String(input).includes("accounts.spotify.com")) return Response.json({ access_token: `token-${++tokens}` });
			requests++;
			return new Response(null, { status: 401 });
		};
		const response = await handleSpotifyRequest(env, mockFetch);
		expect((await response.json()).status).toBe("unavailable");
		expect(tokens).toBe(2);
		expect(requests).toBe(2);
	});
	it("bounds a stalled GitHub response body", async () => {
		vi.useFakeTimers();
		try {
			const mockFetch: typeof fetch = async () => new Response(new ReadableStream({ start() {} }));
			const promise = handleGitHubRequest({}, mockFetch);
			await vi.advanceTimersByTimeAsync(15_000);
			expect((await promise).status).toBe(502);
		} finally { vi.useRealTimers(); }
	});
	it.each(["github", "spotify"])("bounds a stalled %s upstream", async (provider) => {
		vi.useFakeTimers();
		try {
			const stalled: typeof fetch = async (_input, init) => new Promise((_resolve, reject) => {
				init?.signal?.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
			});
			const promise = provider === "github" ? handleGitHubRequest({}, stalled) : handleSpotifyRequest(env, stalled);
			await vi.advanceTimersByTimeAsync(15_000);
			const response = await promise;
			expect(response.status).toBe(provider === "github" ? 502 : 200);
		} finally { vi.useRealTimers(); }
	});
});
