import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import cvHtml from "../../scripts/cv-template.html?raw";
import profile from "../../public/llms.txt?raw";

describe("public candidate positioning", () => {
  it("uses the same junior title in static metadata, CV and public profile", () => {
    for (const source of [indexHtml, cvHtml, profile]) {
      expect(source).toContain("Junior Software Developer");
      expect(source).not.toMatch(/Backend Software Engineer|592|Retail Analytics|Traza AI/);
    }
  });
  it("distinguishes independent projects from employment and links inspectable work", () => {
    expect(cvHtml).toContain("Independent Projects");
    expect(cvHtml).toContain("https://github.com/D-MachadoDev/Zentric");
    expect(cvHtml).toContain("https://github.com/D-MachadoDev/faroo");
    expect(cvHtml).toContain("https://davidmachado.dev/projects/negozio");
  });
});
