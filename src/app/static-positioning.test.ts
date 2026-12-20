import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import cvHtml from "../../scripts/cv-template.html?raw";
import profile from "../../public/llms.txt?raw";

describe("public candidate positioning", () => {
  it("positions the portfolio consistently and checks the existing CV separately", () => {
    expect(cvHtml).toMatch(/full-stack developer.*\.NET.*React/i);
    expect(cvHtml).not.toMatch(/junior/i);
    expect(cvHtml).toContain("avidmachado@gmail.com");
    for (const source of [indexHtml, profile]) {
      expect(source).toContain("Software Developer");
      expect(source).not.toMatch(/full-stack developer|live web applications/i);
      expect(source).toMatch(/I build software/i);
      expect(source).not.toMatch(/junior|internship|first (?:developer )?job|primer empleo|prácticas|estágio|primeiro emprego/i);
    }
    for (const source of [indexHtml, cvHtml, profile]) {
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
