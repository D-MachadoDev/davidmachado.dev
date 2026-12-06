import { createElement, type FunctionComponent } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import type { Language } from "./i18n";

const AppComponent = App as FunctionComponent<{
	initialPath?: string;
	initialLanguage?: Language;
}>;

describe("SSR / client initial render determinism", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("produces identical HTML on initial render regardless of browser storage, media queries, or Math.random", () => {
		const ssrHtml = renderToString(
			createElement(AppComponent, { initialPath: "/", initialLanguage: "en" }),
		);

		const storage = new Map<string, string>([
			["davidmachado.theme", "light"],
			["davidmachado.language", "es"],
			["davidmachado.sound", "muted"],
		]);

		vi.stubGlobal("window", {
			location: { pathname: "/", search: "" },
			localStorage: {
				getItem: (key: string) => storage.get(key) ?? null,
				setItem: (key: string, value: string) => storage.set(key, value),
			},
			matchMedia: () => ({
				matches: false,
				addEventListener: () => {},
				removeEventListener: () => {},
			}),
			addEventListener: () => {},
			removeEventListener: () => {},
		});
		vi.stubGlobal("navigator", { language: "es-CO" });
		vi.spyOn(Math, "random").mockReturnValue(0.9);

		const clientInitialHtml = renderToString(
			createElement(AppComponent, { initialLanguage: "en" }),
		);

		expect(clientInitialHtml).toBe(ssrHtml);
	});
});
