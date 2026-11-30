const DEFAULT_UMAMI_SCRIPT_URL = "https://cloud.umami.is/script.js";
const CF_BEACON_URL = "https://static.cloudflareinsights.com/beacon.min.js";

declare global {
	interface Window {
		umami?: {
			track?: (eventName: string, eventData?: Record<string, string | number | boolean>) => void;
		};
	}
}

/**
 * Injects privacy-first analytics lazily when configured at build time:
 * - Umami (`VITE_UMAMI_WEBSITE_ID`, optional `VITE_UMAMI_SCRIPT_URL`)
 * - Cloudflare Web Analytics (`VITE_CF_BEACON_TOKEN`)
 * Respects browsers sending Do Not Track ("1") and injects nothing when unconfigured.
 */
export function initAnalytics(): void {
	if (typeof window === "undefined" || typeof document === "undefined") return;
	if (navigator.doNotTrack === "1") return;

	const umamiId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim();
	if (umamiId && !document.querySelector('script[data-analytics="umami"]')) {
		const script = document.createElement("script");
		script.defer = true;
		script.src = import.meta.env.VITE_UMAMI_SCRIPT_URL?.trim() || DEFAULT_UMAMI_SCRIPT_URL;
		script.dataset.websiteId = umamiId;
		script.dataset.analytics = "umami";
		document.head.append(script);
	}

	const cfToken = import.meta.env.VITE_CF_BEACON_TOKEN?.trim();
	if (cfToken && !document.querySelector('script[data-analytics="cloudflare"]')) {
		const script = document.createElement("script");
		script.defer = true;
		script.src = CF_BEACON_URL;
		script.dataset.cfBeacon = JSON.stringify({ token: cfToken });
		script.dataset.analytics = "cloudflare";
		document.head.append(script);
	}
}

export function trackEvent(
	eventName: string,
	eventData?: Record<string, string | number | boolean>,
): void {
	if (typeof window === "undefined") return;
	try {
		window.umami?.track?.(eventName, eventData);
	} catch {
		// Analytics must never interrupt navigation or interaction handlers.
	}
}
