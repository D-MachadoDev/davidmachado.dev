let requested = false;

/** One anonymous, non-blocking wakeup when the Zentric case study is opened. */
export function warmZentric(): void {
	if (typeof window === "undefined" || requested) return;
	requested = true;
	void fetch("https://zentric.me/health", {
		method: "GET",
		mode: "no-cors",
		credentials: "omit",
		referrerPolicy: "no-referrer",
		cache: "no-store",
	}).catch(() => {
		// The case study must remain usable if the external demo is asleep or offline.
	});
}
