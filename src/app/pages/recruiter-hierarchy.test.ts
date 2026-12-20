import homeSource from "./HomePage.tsx?raw";
import aboutSource from "./AboutPage.tsx?raw";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ProjectThumbnailMosaic, WindowChrome } from "../components/ProjectShowcase";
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

  it("only declares video previews backed by public files", async () => {
    const { statSync } = await vi.importActual<{
      statSync(path: string): { isFile(): boolean; size: number };
    }>("node:fs");
    for (const { previewVideo, previewPoster } of projects) {
      if (previewVideo === undefined) continue;
      expect(previewVideo).toMatch(/^\/(?!\/)(?!.*\.\.)[^?#]+$/);
      const file = statSync(`public${previewVideo}`);
      expect(file.isFile()).toBe(true);
      expect(file.size).toBeGreaterThan(0);
      expect(previewPoster).toMatch(/^\/(?!\/)(?!.*\.\.)[^?#]+\.webp$/);
      const posterFile = statSync(`public${previewPoster}`);
      expect(posterFile.isFile()).toBe(true);
      expect(posterFile.size).toBeGreaterThan(0);
    }
  });

  it("links each static cover to its case and keeps playback outside links", () => {
    const html = renderToStaticMarkup(createElement(App as FunctionComponent<{ initialPath: string }>, { initialPath: "/projects" }));
    const anchors = html.match(/<a\b[\s\S]*?<\/a>/g) ?? [];
    for (const anchor of anchors) expect(anchor).not.toMatch(/<(video|button)\b/);
    for (const project of projects) {

      const cover = anchors.find((anchor) =>
        anchor.includes(`href="/projects/${project.id}"`) && anchor.includes("aria-label=")
      );
      expect(cover, project.id).toMatch(/<(img|svg)\b/);
    }
  });

  it("defers the three project previews and keeps the next case static", () => {
    const previews = projects.filter((project) => project.previewVideo);
    expect(previews.map(({ id }) => id)).toEqual(["zentric", "faroo", "negozio"]);
    const html = renderToStaticMarkup(createElement(App as FunctionComponent<{ initialPath: string }>, { initialPath: "/projects" }));
    expect(html.match(/<video\b/g)).toHaveLength(previews.length);
    expect(html.match(/<video[^>]*poster="[^"]+"/g)).toHaveLength(previews.length);
    expect(html).not.toMatch(/<video[^>]* (src|autoPlay|controls)=/i);
    for (const project of previews) {
      expect(project.previewVideo).toBe(`/videos/${project.id}-preview.mp4`);
      expect(project.previewPoster).toBe(`/videos/${project.id}-poster.webp`);
      expect(html).toContain(`poster="${project.previewPoster}"`);
      expect(html).toContain(`<img src="${project.previewPoster}"`);
      const next = renderToStaticMarkup(createElement(ProjectThumbnailMosaic, { project, language: "en", compact: true }));
      expect(next).not.toContain("<video");
    }
    const farooCaseHtml = renderToStaticMarkup(createElement(App as FunctionComponent<{ initialPath: string }>, { initialPath: "/projects/faroo" }));
    expect(farooCaseHtml).toContain('poster="/videos/faroo-poster.webp"');
    expect(farooCaseHtml).toContain('/images/faroo/faroo-dashboard.webp');
  });
});

it("keeps the desktop navigation centered without animating a translation", () => {
  const html = renderToStaticMarkup(createElement(App as FunctionComponent<{ initialPath: string }>, { initialPath: "/projects" }));
  const nav = html.match(/<nav[^>]*lg:flex[^>]*>/)?.[0];
  expect(nav).toContain("2xl:inset-x-0");
  expect(nav).not.toContain("translate");
});

it("uses high contrast labels on light and dark preview bars", () => {
  for (const theme of ["light", "dark"] as const) {
    const html = renderToStaticMarkup(createElement(WindowChrome, { url: "https://example.org", theme }));
    expect(html).toContain(theme === "light" ? "text-neutral-700" : "text-neutral-400");
  }
});
