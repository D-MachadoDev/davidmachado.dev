import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects";
import { RouterProvider } from "../router";
import { ProjectNextPreview } from "./ProjectNextPreview";

describe("ProjectNextPreview", () => {
	it("renders upright preview card with short title, year, and category without pointer-tilt CSS vars", () => {
		const project = projects[0];
		const shortTitle = project.title.split(" — ")[0];
		const html = renderToStaticMarkup(
			createElement(
				RouterProvider,
				null,
				createElement(ProjectNextPreview, { project, language: "es" }),
			),
		);

		expect(html).toContain(shortTitle);
		expect(html).toContain(String(project.year));
		expect(html.replace(/&amp;/g, "&")).toContain(project.category);
		expect(html).not.toContain("--preview-x");
		expect(html).not.toContain("--preview-y");
		expect(html).not.toContain("--preview-rotate");
		expect(html).not.toContain("rotate(");
		expect(html).not.toContain("-ml-6");
		expect(html).not.toContain('fetchpriority="high"');
		expect(html).toContain("rounded-2xl");
		expect(html).toContain("rounded-lg");
	});
});
