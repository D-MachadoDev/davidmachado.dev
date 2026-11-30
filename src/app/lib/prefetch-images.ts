import type { Project } from "../data/projects";

const prefetchedUrls = new Set<string>();

function shouldSkipPrefetch(): boolean {
	if (typeof window === "undefined" || typeof document === "undefined") return true;
	const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	return Boolean(conn?.saveData);
}

/**
 * Warms browser cache for unique image URLs without blocking main-thread layout.
 */
export function prefetchImageUrls(urls: readonly string[]): void {
	if (shouldSkipPrefetch()) return;

	for (const url of urls) {
		if (!url || prefetchedUrls.has(url)) continue;
		prefetchedUrls.add(url);
		const img = new Image();
		img.decoding = "async";
		img.src = url;
	}
}

export function prefetchProjectCovers(projects: readonly Project[]): void {
	const urls: string[] = [];
	for (const project of projects) {
		const primary = project.showcase?.[0]?.src;
		const secondary = project.showcase?.[1]?.src;
		if (primary) urls.push(primary);
		if (secondary) urls.push(secondary);
	}
	prefetchImageUrls(urls);
}

export function prefetchProjectGallery(project: Project): void {
	const urls: string[] = [];
	for (const view of project.showcase ?? []) {
		urls.push(view.src);
	}
	for (const feature of project.featureShowcases ?? []) {
		for (const view of feature.views) {
			urls.push(view.src);
		}
	}
	prefetchImageUrls(urls);
}
