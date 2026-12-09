import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects";
import { RouterProvider } from "../router";
import { ProjectsPage } from "./ProjectsPage";

function renderProjectsPage(language: "en" | "es" | "pt" = "en") {
	return renderToString(
		<RouterProvider initialPath="/projects">
			<ProjectsPage language={language} />
		</RouterProvider>,
	);
}

describe("ProjectsPage", () => {
	it("renders a single card link per project and focus-within overlay", () => {
		const html = renderProjectsPage("en");

		for (const project of projects) {
			const hrefMatches = html.match(new RegExp(`href="/projects/${project.id}"`, "g")) ?? [];
			expect(hrefMatches).toHaveLength(1);
		}

		expect(html).toContain("group-focus-within:opacity-100");
		expect(html).toContain("after:absolute after:inset-0");
	});
});
