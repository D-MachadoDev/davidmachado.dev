import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects";
import { RouterProvider } from "../router";
import { ProjectPage } from "./ProjectPage";
import { ProjectsPage } from "./ProjectsPage";

const source = "/videos/zentric-walkthrough.mp4";

describe("project detail walkthrough", () => {
	it("keeps the visual walkthrough inside the overview with user-controlled audio", () => {
		for (const language of ["en", "es", "pt"] as const) {
			const html = renderToStaticMarkup(createElement(RouterProvider, null,
				createElement(ProjectPage, { project: projects[0], language }),
			));
			const video = html.match(/<video[^>]*zentric-walkthrough[^>]*>/)?.[0];
			expect(video).toBeDefined();
			expect(video).toContain("controls=");
			expect(video).toContain('preload="none"');
			expect(video).not.toMatch(/\s(?:autoPlay|autoplay|muted|loop)=/);
			expect(html.indexOf(source)).toBeGreaterThan(html.indexOf(projects[0].description[language]));
			expect(html).toContain("PostgresConcurrencyE2ETests.cs");
		}
	});

	it("does not load the detail walkthrough in the project index or unrelated cases", () => {
		for (const page of [
			createElement(ProjectsPage, { language: "en" }),
			createElement(ProjectPage, { project: projects[1], language: "en" }),
		]) {
			const html = renderToStaticMarkup(createElement(RouterProvider, null, page));
			expect(html).not.toContain(source);
		}
	});
});
