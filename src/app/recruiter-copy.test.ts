import { describe, expect, it } from "vitest";
import { languageOrder, translations } from "./i18n";

describe("recruiter-first public copy", () => {
  it("names the full-stack role, tools and first-job goal in every language", () => {
    for (const language of languageOrder) {
      const copy = translations[language];
      expect(copy["hero.subtitle1"]).toMatch(/full-stack.*\.NET.*React/i);
      expect(copy["meta.title"]).toContain(copy["hero.subtitle1"]);
      expect(copy["meta.title"]).not.toMatch(/backend|typescript/i);
      expect(Object.values(copy).join(" ")).not.toMatch(/j[uú]nior/i);
      expect(copy["hero.available"]).toMatch(/internship|prácticas|estágio/i);
      expect(copy["hero.available"]).toMatch(/first|primer empleo|primeiro emprego/i);
      const hero = Object.entries(copy).filter(([key]) => key.startsWith("hero.desc")).map(([, value]) => value).join(" ");
      expect(hero).toContain("PostgreSQL");
      expect(hero).not.toMatch(/typescript|cloud/i);
      expect(copy["gallery.lede"]).toContain(copy["gallery.statusInProgress"]);
    }
  });
  it("explains project notes through problems rather than architecture labels", () => {
    for (const language of languageOrder) {
      const copy = translations[language];
      const notes = Object.entries(copy).filter(([key]) => /^about.note[123]/.test(key)).map(([, value]) => value).join(" ");
      expect(notes).not.toMatch(/CQRS|Outbox|R2|handlers|Edge/);
      expect(copy["projects.statusBuilding"]).not.toMatch(/2027|Q1/);
    }
  });
  it("addresses the hiring team rather than advertising the recruiter's next job", () => {
    expect(translations.en["about.contactTitle"]).toContain("team");
    expect(translations.es["about.contactTitle"]).toContain("equipo");
    expect(translations.pt["about.contactTitle"]).toContain("equipe");
  });
});
