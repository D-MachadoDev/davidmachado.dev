import type { Project } from "../data/projects";

const prefetchedUrls = new Set<string>();
const MAX_INITIAL_COVERS = 2;

function shouldSkipPrefetch(): boolean {
	if (typeof window === "undefined" || typeof document === "undefined") return true;
	const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	return Boolean(conn?.saveData);
}

function getProjectPosterUrl(project: Project): string | undefined {
	return project.previewPoster ?? project.showcase?.[0]?.src;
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
		const cover = getProjectPosterUrl(project);
		if (cover) urls.push(cover);
		if (urls.length >= MAX_INITIAL_COVERS) break;
	}
	prefetchImageUrls(urls);
}

export function prefetchProjectFocusCover(project: Project): void {
	const cover = getProjectPosterUrl(project);
	if (cover) prefetchImageUrls([cover]);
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
