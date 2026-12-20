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
	it("renders a recruiter-readable vertical index with visible project actions", () => {
		const html = renderProjectsPage("en");

		for (const project of projects) {
			const hrefMatches = html.match(new RegExp(`href="/projects/${project.id}"`, "g")) ?? [];
			expect(hrefMatches.length).toBeGreaterThanOrEqual(2);
		}

		expect(html).toContain("How I reconciled rent payments, protected bookings from conflicts, and reserved stock during checkout.");
		expect(html).toContain(">GitHub</a>");
		expect(html).toContain("Use a database uniqueness rule to reject conflicting bookings for the same slot.");
		expect(html).not.toContain("overflow-x-auto");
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

	it("keeps the closing links independent from project cards", () => {
		const html = renderProjectsPage("en");

		expect(html).toContain(">LinkedIn</a>");
		expect(html).toContain(">CV</a>");
		expect(html).not.toContain("all repositories");
	});
});
