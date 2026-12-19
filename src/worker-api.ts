import { parseGitHubContributionsHtml } from "./app/lib/github-contributions";

export interface SpotifyEnv {
	SPOTIFY_CLIENT_ID?: string;
	SPOTIFY_CLIENT_SECRET?: string;
	SPOTIFY_REFRESH_TOKEN?: string;
	GITHUB_USERNAME?: string;
}

export interface SpotifyTrackPayload {
	status: "playing" | "last_played" | "unavailable";
	isPlaying: boolean;
	title?: string;
	artist?: string;
	album?: string;
	albumImageUrl?: string | null;
	spotifyUrl?: string | null;
	playedAt?: string | null;
}

interface SpotifyArtistRaw {
	name?: string;
}

interface SpotifyImageRaw {
	url?: string;
}

interface SpotifyTrackRaw {
	name?: string;
	artists?: SpotifyArtistRaw[];
	album?: {
		name?: string;
		images?: SpotifyImageRaw[];
	};
	external_urls?: {
		spotify?: string;
	};
}

const DEFAULT_GITHUB_USERNAME = "D-MachadoDev";
const SPOTIFY_EXPIRY_BUFFER_SECONDS = 60;
const DEFAULT_SPOTIFY_EXPIRES_IN_SECONDS = 3600;

interface CachedSpotifyToken {
	cacheKey: string;
	token: string;
	expiresAt: number;
}

let cachedSpotifyToken: CachedSpotifyToken | null = null;
const UPSTREAM_TIMEOUT_MS = 8_000;

async function fetchWithTimeout(fetchImpl: typeof fetch, input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		return await Promise.race([
			fetchImpl(input, { ...init, signal: controller.signal }),
			new Promise<never>((_, reject) => {
				timer = setTimeout(() => { controller.abort(); reject(new Error("Upstream timeout")); }, UPSTREAM_TIMEOUT_MS);
			}),
		]);
	} finally { if (timer !== undefined) clearTimeout(timer); }
}


export function resetSpotifyTokenCache(): void {
	cachedSpotifyToken = null;
}

const CORS_HEADERS: HeadersInit = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(body: unknown, status = 200, cacheControl = "no-store"): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": cacheControl,
			...CORS_HEADERS,
		},
	});
}

function mapSpotifyTrack(
	track: SpotifyTrackRaw,
	isPlaying: boolean,
	playedAt?: string | null,
): SpotifyTrackPayload | null {
	if (!track.name) return null;
	const artists = (track.artists ?? [])
		.map((artist) => artist.name?.trim())
		.filter((name): name is string => Boolean(name));

	return {
		status: isPlaying ? "playing" : "last_played",
		isPlaying,
		title: track.name,
		artist: artists.join(", "),
		album: track.album?.name ?? "",
		albumImageUrl: track.album?.images?.[0]?.url ?? null,
		spotifyUrl: track.external_urls?.spotify ?? null,
		...(playedAt ? { playedAt } : {}),
	};
}

async function readResponseText(response: Response): Promise<string> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		return await Promise.race([
			response.text(),
			new Promise<never>((_, reject) => {
				timer = setTimeout(() => reject(new Error("Upstream body timeout")), UPSTREAM_TIMEOUT_MS);
			}),
		]);
	} finally { if (timer !== undefined) clearTimeout(timer); }
}

async function safeParseJson(response: Response): Promise<unknown> {
	const text = await readResponseText(response);
	if (!text) return null;
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}

async function getSpotifyAccessToken(
	env: SpotifyEnv,
	fetchImpl: typeof fetch,
): Promise<string | null> {
	const clientId = env.SPOTIFY_CLIENT_ID?.trim();
	const clientSecret = env.SPOTIFY_CLIENT_SECRET?.trim();
	const refreshToken = env.SPOTIFY_REFRESH_TOKEN?.trim();

	if (!clientId || !clientSecret || !refreshToken) {
		return null;
	}

	const cacheKey = `${clientId}\0${clientSecret}\0${refreshToken}`;
	const now = Date.now();
	if (
		cachedSpotifyToken &&
		cachedSpotifyToken.cacheKey === cacheKey &&
		cachedSpotifyToken.expiresAt > now
	) {
		return cachedSpotifyToken.token;
	}

	const body = new URLSearchParams({
		grant_type: "refresh_token",
		refresh_token: refreshToken,
	});

	const res = await fetchWithTimeout(fetchImpl, "https://accounts.spotify.com/api/token", {
		method: "POST",
		headers: {
			Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body,
	});

	if (!res.ok) return null;
	const data = (await safeParseJson(res)) as {
		access_token?: string;
		expires_in?: number;
	} | null;
	const token = data?.access_token;
	if (!token) return null;

	const expiresInSeconds =
		typeof data.expires_in === "number" && Number.isFinite(data.expires_in)
			? data.expires_in
			: DEFAULT_SPOTIFY_EXPIRES_IN_SECONDS;
	const ttlMs = Math.max(0, expiresInSeconds - SPOTIFY_EXPIRY_BUFFER_SECONDS) * 1000;
	if (ttlMs > 0) {
		cachedSpotifyToken = {
			cacheKey,
			token,
			expiresAt: Date.now() + ttlMs,
		};
	} else {
		cachedSpotifyToken = null;
	}

	return token;
}

export async function handleGitHubRequest(
	env: SpotifyEnv,
	fetchImpl: typeof fetch = fetch,
): Promise<Response> {
	const username = env.GITHUB_USERNAME?.trim() || DEFAULT_GITHUB_USERNAME;
	try {
		const res = await fetchWithTimeout(fetchImpl,
			`https://github.com/users/${encodeURIComponent(username)}/contributions`,
			{
				headers: {
					"User-Agent": "davidmachado-portfolio-worker",
					Accept: "text/html",
				},
			},
		);

		if (!res.ok) {
			return jsonResponse({ error: `GitHub returned ${res.status}` }, 502, "no-store");
		}

		const html = await readResponseText(res);
		const snapshot = parseGitHubContributionsHtml(html, username);
		if (snapshot.weeks.length === 0) {
			return jsonResponse({ error: "Parsed 0 contribution weeks" }, 502, "no-store");
		}

		return jsonResponse(
			snapshot,
			200,
			"public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600",
		);
	} catch {
		return jsonResponse({ error: "Failed to reach GitHub contributions" }, 502, "no-store");
	}
}

export async function handleSpotifyRequest(
	env: SpotifyEnv,
	fetchImpl: typeof fetch = fetch,
): Promise<Response> {
	const unavailable: SpotifyTrackPayload = { status: "unavailable", isPlaying: false };

	try {
		let token = await getSpotifyAccessToken(env, fetchImpl);
		if (!token) {
			return jsonResponse(unavailable, 200, "no-store");
		}

		let refreshed = false;
		const spotifyFetch = async (url: string): Promise<Response | null> => {
			let response = await fetchWithTimeout(fetchImpl, url, { headers: { Authorization: `Bearer ${token}` } });
			if (response.status === 401) {
				const rejectedToken = token;
				if (cachedSpotifyToken?.token === rejectedToken) resetSpotifyTokenCache();
				if (refreshed) return null;
				refreshed = true;
				token = await getSpotifyAccessToken(env, fetchImpl);
				if (!token || token === rejectedToken) return null;
				response = await fetchWithTimeout(fetchImpl, url, { headers: { Authorization: `Bearer ${token}` } });
				if (response.status === 401) {
					if (cachedSpotifyToken?.token === token) resetSpotifyTokenCache();
					return null;
				}
			}
			return response;
		};
		const currentRes = await spotifyFetch("https://api.spotify.com/v1/me/player/currently-playing");
		if (!currentRes) return jsonResponse(unavailable, 200, "no-store");
		if (currentRes.status === 200) {
			const current = (await safeParseJson(currentRes)) as { is_playing?: boolean; item?: SpotifyTrackRaw } | null;
			if (current?.item) {
				const mapped = mapSpotifyTrack(current.item, Boolean(current.is_playing));
				if (mapped) return jsonResponse(mapped, 200, "public, max-age=15, s-maxage=15");
			}
		}
		const recentRes = await spotifyFetch("https://api.spotify.com/v1/me/player/recently-played?limit=1");
		if (recentRes?.ok) {
			const recent = (await safeParseJson(recentRes)) as { items?: { track?: SpotifyTrackRaw; played_at?: string }[] } | null;
			const first = recent?.items?.[0];
			if (first?.track) {
				const mapped = mapSpotifyTrack(first.track, false, first.played_at ?? null);
				if (mapped) return jsonResponse(mapped, 200, "public, max-age=60, s-maxage=60");
			}
		}

		return jsonResponse(unavailable, 200, "no-store");
	} catch {
		return jsonResponse(unavailable, 200, "no-store");
	}
}

export async function handleApiRequest(
	request: Request,
	env: SpotifyEnv,
	fetchImpl: typeof fetch = fetch,
): Promise<Response | null> {
	const url = new URL(request.url);
	if (!url.pathname.startsWith("/api/")) {
		return null;
	}

	if (request.method !== "GET" && request.method !== "HEAD") {
		if (request.method === "OPTIONS") {
			return new Response(null, {
				status: 204,
				headers: CORS_HEADERS,
			});
		}
		return jsonResponse({ error: "Method not allowed" }, 405, "no-store");
	}

	if (url.pathname === "/api/github") {
		return handleGitHubRequest(env, fetchImpl);
	}

	if (url.pathname === "/api/spotify") {
		return handleSpotifyRequest(env, fetchImpl);
	}

	return jsonResponse({ error: "Not found" }, 404, "no-store");
}
