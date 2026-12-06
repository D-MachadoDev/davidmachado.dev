import { createElement, type FunctionComponent } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";
import type { Language } from "./i18n";

const AppComponent = App as FunctionComponent<{
	initialPath?: string;
	initialLanguage?: Language;
}>;

describe("root container accessibility", () => {
	it("does not expose interactive click or role attributes on the root container in rendered HTML", () => {
		for (const path of ["/", "/es", "/projects", "/gallery", "/about"]) {
			const html = renderToString(
				createElement(AppComponent, { initialPath: path, initialLanguage: "en" }),
			);
			const rootOpenTag = html.match(/^<div\b[^>]*>/)?.[0];

			expect(rootOpenTag).toBeDefined();
			expect(rootOpenTag).not.toMatch(/\bonclick\b/i);
			expect(rootOpenTag).not.toMatch(/\bonpointerdown\b/i);
			expect(rootOpenTag).not.toMatch(/\brole=/i);
			expect(rootOpenTag).not.toMatch(/\btabindex=/i);
		}
	});
});
