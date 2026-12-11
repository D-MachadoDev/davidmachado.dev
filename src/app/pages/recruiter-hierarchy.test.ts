import homeSource from "./HomePage.tsx?raw";
import aboutSource from "./AboutPage.tsx?raw";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProjectThumbnailMosaic } from "../components/ProjectShowcase";
import App from "../App";
import { projects } from "../data/projects";

describe("recruiter-first hierarchy", () => {
  it("keeps the home introduction focused on work rather than rotating technology and quotes", () => {
    const source = homeSource;
    expect(source).not.toContain("<TechCarousel");
    expect(source).not.toContain("<RotatingQuote");
    expect(source).toContain('"hero.ctaWork"');
    expect(source).toContain("<PondBreakout");
  });

  it("does not claim a hard-coded test total on the about page", () => {
    const html = aboutSource;
    expect(html).not.toContain("592");
    expect(html).not.toContain("Prompt Engineering");
  });

  it("never nests playable preview controls inside navigation links", () => {
    const html = renderToStaticMarkup(createElement(App as FunctionComponent<{ initialPath: string }>, { initialPath: "/projects" }));
    for (const anchor of html.match(/<a\b[\s\S]*?<\/a>/g) ?? []) {
      expect(anchor).not.toContain("<video");
    }
  });

  it("gives visitors native playback controls rather than forcing autoplay", () => {
    const project = projects.find((entry) => entry.previewVideo);
    if (!project) throw new Error("A project preview is required");
    const html = renderToStaticMarkup(createElement(ProjectThumbnailMosaic, { project, language: "en" }));
    expect(html).toMatch(/<video[^>]*controls=""/);
    expect(html).not.toContain('autoplay=""');
  });
});
