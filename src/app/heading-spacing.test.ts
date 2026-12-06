import { createElement, type FunctionComponent } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";
import { GitHubActivityCard } from "./components/GitHubActivityCard";
import { languageOrder, type Language } from "./i18n";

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
		const expected: Record<(typeof languageOrder)[number], string> = {
			en: "I write code so other people can keep it",
			es: "Escribo código para que otros puedan mantenerlo",
			pt: "Escrevo código para que outras pessoas possam mantê-lo",
		};

		for (const language of languageOrder) {
			const html = renderToString(
				createElement(AppComponent, { initialPath: "/about", initialLanguage: language }),
			);
			const h1Inner = extractHeadingHtml(html, /<h1[^>]*>([\s\S]*?)<\/h1>/);

			expect(h1Inner).not.toContain("<!-- -->");
			expect(stripTagsAndComments(h1Inner)).toBe(expected[language]);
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

	it("renders ProjectPage section 07 architecture heading with a space after the slash", () => {
		const expected: Record<(typeof languageOrder)[number], string> = {
			en: "07 / Architecture highlights",
			es: "07 / Arquitectura y decisiones",
			pt: "07 / Arquitetura e decisões",
		};

		for (const language of languageOrder) {
			const html = renderToString(
				createElement(AppComponent, {
					initialPath: "/projects/zentric",
					initialLanguage: language,
				}),
			);
			const h2Inner = extractHeadingHtml(
				html,
				/<h2[^>]*>((?:(?!<\/h2>)[\s\S])*?07(?:(?!<\/h2>)[\s\S])*?)<\/h2>/,
			);

			expect(h2Inner).not.toContain("<!-- -->");
			expect(stripTagsAndComments(h2Inner)).toBe(expected[language]);
			expect(stripTagsAndComments(h2Inner).toUpperCase()).not.toContain("/ARCHITECTURE");
		}
	});
});
