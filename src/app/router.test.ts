import { describe, expect, it } from "vitest";
import {
  extractPathLanguage,
  parseRoute,
  routeKey,
  stripLanguagePrefix,
  withPathLanguage,
} from "./router";

describe("parseRoute", () => {
  it("maps the root to the pond", () => {
    expect(parseRoute("/")).toEqual({ name: "home" });
  });

  it("maps the top-level pages", () => {
    expect(parseRoute("/projects")).toEqual({ name: "projects" });
    expect(parseRoute("/gallery")).toEqual({ name: "gallery" });
    expect(parseRoute("/about")).toEqual({ name: "about" });
  });

  it("maps a project case study", () => {
    expect(parseRoute("/projects/zentric")).toEqual({ name: "project", id: "zentric" });
  });

  it("maps Spanish /es prefixed routes cleanly", () => {
    expect(parseRoute("/es")).toEqual({ name: "home" });
    expect(parseRoute("/es/")).toEqual({ name: "home" });
    expect(parseRoute("/es/projects")).toEqual({ name: "projects" });
    expect(parseRoute("/es/projects/zentric")).toEqual({ name: "project", id: "zentric" });
    expect(parseRoute("/es/gallery")).toEqual({ name: "gallery" });
    expect(parseRoute("/es/about")).toEqual({ name: "about" });
    expect(parseRoute("/es/nope")).toEqual({ name: "notFound" });
  });

  it("preserves and strips language prefixes only for SPA routes", () => {
    expect(extractPathLanguage("/es")).toBe("es");
    expect(extractPathLanguage("/es/about")).toBe("es");
    expect(extractPathLanguage("/projects")).toBeNull();
    expect(stripLanguagePrefix("/es")).toBe("/");
    expect(stripLanguagePrefix("/es/projects")).toBe("/projects");
    expect(withPathLanguage("/", "es")).toBe("/es");
    expect(withPathLanguage("/projects/zentric", "es")).toBe("/es/projects/zentric");
    expect(withPathLanguage("/assets/cv/david-machado-cv.pdf", "es")).toBe(
      "/assets/cv/david-machado-cv.pdf",
    );
  });

  it("decodes a project id", () => {
    expect(parseRoute("/projects/retail%20analytics")).toEqual({
      name: "project",
      id: "retail analytics",
    });
  });

  it("ignores a trailing slash", () => {
    expect(parseRoute("/projects/")).toEqual({ name: "projects" });
    expect(parseRoute("/projects/zentric/")).toEqual({ name: "project", id: "zentric" });
  });

  it("falls back to not found", () => {
    expect(parseRoute("/nope")).toEqual({ name: "notFound" });
    expect(parseRoute("/projects/a/b")).toEqual({ name: "notFound" });
  });
});

describe("routeKey", () => {
  it("distinguishes project pages", () => {
    expect(routeKey({ name: "project", id: "zentric" })).toBe("project:zentric");
    expect(routeKey({ name: "projects" })).toBe("projects");
  });
});
