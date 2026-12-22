import { beforeEach, describe, expect, it, vi } from "vitest";
import { warmZentric } from "./warm-zentric";

describe("warmZentric", () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("does nothing during server rendering", () => {
		const request = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null));
		warmZentric();
		expect(request).not.toHaveBeenCalled();
	});

	it("sends one anonymous health GET without a referrer for repeated visits", async () => {
		vi.stubGlobal("window", {});
		const request = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null));
		warmZentric();
		warmZentric();
		await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(1));
		expect(request).toHaveBeenCalledWith("https://zentric.me/health", {
			method: "GET",
			mode: "no-cors",
			credentials: "omit",
			referrerPolicy: "no-referrer",
			cache: "no-store",
		});
	});
});
