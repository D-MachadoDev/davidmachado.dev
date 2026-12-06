import { handleApiRequest, type SpotifyEnv } from "./worker-api";

interface AssetsBinding {
	fetch: (request: Request) => Promise<Response>;
}

interface WorkerEnv extends SpotifyEnv {
	ASSETS: AssetsBinding;
}

export default {
	async fetch(request: Request, env: WorkerEnv): Promise<Response> {
		const apiResponse = await handleApiRequest(request, env);
		if (apiResponse) {
			return apiResponse;
		}
		return env.ASSETS.fetch(request);
	},
};
