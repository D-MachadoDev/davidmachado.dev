import { createElement, type FunctionComponent } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects";
import { RouterProvider } from "../router";
import { ProjectsPage } from "./ProjectsPage";

const RouterWrapper = RouterProvider as FunctionComponent<{ initialPath?: string }>;

function renderProjectsPage(language: "en" | "es" | "pt" = "en") {
	return renderToString(
		createElement(
			RouterWrapper,
			{ initialPath: "/projects" },
			createElement(ProjectsPage, { language }),
		),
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

	it("keeps thumbnails free of duplicated titles or status pills and renders NegozioApp", () => {
		const html = renderProjectsPage("en");

		for (const project of projects) {
			const shortTitle = project.title.split(" — ")[0];
			expect(html).not.toMatch(
				new RegExp(`<span[^>]*text-white[^>]*>${shortTitle}<\\/span>`),
			);
			expect(html).toContain(project.role.replaceAll("&", "&amp;"));
		}

		expect(html).toContain("NegozioApp");
		expect(html).not.toContain(">SELECTED WORK");
		expect(html).not.toContain("aria-pressed=");
	});

	it("stretches the GitHub closing card to match project card row height", () => {
		const html = renderProjectsPage("en");

		expect(html).toContain("sm:items-stretch");
		expect(html).toContain("sm:self-stretch");
	});
});
