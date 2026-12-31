import { projects } from "./app/data/projects";
import { handleApiRequest, type SpotifyEnv } from "./worker-api";

interface AssetsBinding {
	fetch: (request: Request) => Promise<Response>;
}

interface WorkerEnv extends SpotifyEnv {
	ASSETS: AssetsBinding;
}

const BASE_SPA_ROUTES = [
	"/",
	"/projects",
	...projects.map((project) => `/projects/${project.id}`),
	"/gallery",
	"/about",
];

const KNOWN_SPA_ROUTES = new Set<string>([
	...BASE_SPA_ROUTES,
	...BASE_SPA_ROUTES.map((route) => (route === "/" ? "/es" : `/es${route}`)),
]);

const LEGACY_REDIRECTS: Record<string, string> = {
	"/projects/ordertaller": "/projects/roda",
	"/es/projects/ordertaller": "/es/projects/roda",
};

function isAssetPath(pathname: string): boolean {
	const lastSegment = pathname.split("/").pop() ?? "";
	return /\.[a-z0-9]+$/i.test(lastSegment);
}

export default {
	async fetch(request: Request, env: WorkerEnv): Promise<Response> {
		const apiResponse = await handleApiRequest(request, env);
		if (apiResponse) {
			return apiResponse;
		}

		const url = new URL(request.url);
		const normalizedPath = url.pathname.replace(/\/+$/, "") || "/";

		const redirectTarget = LEGACY_REDIRECTS[normalizedPath];
		if (redirectTarget) {
			return Response.redirect(`${url.origin}${redirectTarget}${url.search}`, 301);
		}

		if (KNOWN_SPA_ROUTES.has(normalizedPath) || isAssetPath(url.pathname)) {
			return env.ASSETS.fetch(request);
		}

		const notFoundUrl = new URL(normalizedPath.startsWith("/es/") ? "/es/404.html" : "/404.html", url.origin);
		const notFoundRes = await env.ASSETS.fetch(
			new Request(notFoundUrl.toString(), {
				method: request.method === "HEAD" ? "HEAD" : "GET",
			}),
		);

		if (notFoundRes.ok) {
			return new Response(notFoundRes.body, {
				status: 404,
				statusText: "Not Found",
				headers: notFoundRes.headers,
			});
		}

		return new Response("Not Found", {
			status: 404,
			headers: { "Content-Type": "text/plain; charset=utf-8" },
		});
	},
};
