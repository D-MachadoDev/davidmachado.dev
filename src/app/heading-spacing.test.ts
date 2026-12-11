import { createElement, type FunctionComponent } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";
import { GitHubActivityCard } from "./components/GitHubActivityCard";
import { t, languageOrder, type Language } from "./i18n";

const AppComponent = App as FunctionComponent<{
	initialPath?: string;
	initialLanguage?: Language;
}>;

function extractHeadingHtml(html: string, pattern: RegExp): string {
	const match = html.match(pattern);
	if (!match) {
		throw new Error(`Heading not found for pattern: ${pattern}`);
	}
	return match[1];
}

function stripTagsAndComments(html: string): string {
	return html.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "");
}

describe("accessible heading spacing", () => {
	it("renders AboutPage h1 with an inline space and without SSR comment-split whitespace", () => {


		for (const language of languageOrder) {
			const html = renderToString(
				createElement(AppComponent, { initialPath: "/about", initialLanguage: language }),
			);
			const h1Inner = extractHeadingHtml(html, /<h1[^>]*>([\s\S]*?)<\/h1>/);

			expect(h1Inner).not.toContain("<!-- -->");
			expect(stripTagsAndComments(h1Inner)).toBe(`${t(language, "about.heading")} ${t(language, "about.headingAccent")}`);
			expect(stripTagsAndComments(h1Inner)).not.toContain("codeso");
		}
	});

	it("renders GitHubActivityCard h2 with an inline space and without SSR comment-split whitespace", () => {
		const expected: Record<(typeof languageOrder)[number], string> = {
			en: "GitHub Activity",
			es: "GitHub en vivo",
			pt: "GitHub ao vivo",
		};

		for (const language of languageOrder) {
			const html = renderToString(createElement(GitHubActivityCard, { language }));
			const h2Inner = extractHeadingHtml(
				html,
				/<h2[^>]*id="github-activity-heading"[^>]*>([\s\S]*?)<\/h2>/,
			);

			expect(h2Inner).not.toContain("<!-- -->");
			expect(stripTagsAndComments(h2Inner)).toBe(expected[language]);
			expect(stripTagsAndComments(h2Inner)).not.toContain("GitHubActivity");
		}
	});

	it("renders ProjectPage supporting heading without duplicated section numbering", () => {
		const expected: Record<(typeof languageOrder)[number], string> = {
			en: "How it works",
			es: "Cómo funciona",
			pt: "Como funciona",
		};

		for (const language of languageOrder) {
			const html = renderToString(
				createElement(AppComponent, {
					initialPath: "/projects/zentric",
					initialLanguage: language,
				}),
			);
			const h2Inner = extractHeadingHtml(html, /<h2[^>]*>(How it works|Cómo funciona|Como funciona)<\/h2>/);

			expect(h2Inner).not.toContain("<!-- -->");
			expect(stripTagsAndComments(h2Inner)).toBe(expected[language]);
		}
	});
});
