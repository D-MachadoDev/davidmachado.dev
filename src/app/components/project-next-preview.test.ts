import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects";
import { RouterProvider } from "../router";
import { ProjectNextPreview } from "./ProjectNextPreview";

describe("ProjectNextPreview", () => {
	it("links to the next case with its readable name and no competing media", () => {
		const project = projects[0];
		const html = renderToStaticMarkup(createElement(RouterProvider, null,
			createElement(ProjectNextPreview, { project, language: "es" }),
		));
		expect(html).toContain(project.title.split(" — ")[0]);
		expect(html).toContain(`href="/projects/${project.id}"`);
		expect(html).not.toMatch(/<(video|button|img)\b/);

	});
});
