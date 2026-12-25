import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import spanishCvHtml from "../../scripts/cv-backend-es.html?raw";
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
  it("keeps the confirmed education details in both CV sources", () => {
    expect(cvHtml).toMatch(/third semester/i);
    expect(cvHtml).toMatch(/expected graduation in mid-2028/i);
    expect(spanishCvHtml).toMatch(/tercer semestre/i);
    expect(spanishCvHtml).toMatch(/graduación prevista a mediados de 2028/i);
    for (const source of [cvHtml, spanishCvHtml]) {
      expect(source).not.toMatch(/final semester|final internship|último semestre|etapa productiva|2022 – 2026/i);
    }
  });
  it("distinguishes independent projects from employment and links inspectable work", () => {
    expect(cvHtml).toContain("Independent Projects");
    for (const source of [cvHtml, spanishCvHtml, profile]) {
      expect(source).toContain("https://github.com/D-MachadoDev/Zentric");
      expect(source).toContain("https://faroo.tech/explorar");
      expect(source).toMatch(/https:\/\/davidmachado\.dev\/(?:es\/)?projects\/faroo/);
      expect(source).not.toMatch(/github\.com\/D-MachadoDev\/(?:faroo|leaseflow)/i);
      expect(source).toContain("https://davidmachado.dev/projects/negozio");
    }
  });
});
