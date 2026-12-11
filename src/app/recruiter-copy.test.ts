import { describe, expect, it } from "vitest";
import { languageOrder, translations } from "./i18n";

describe("recruiter-first public copy", () => {
  it("positions the candidate as junior without a framework in the headline", () => {
    for (const language of languageOrder) {
      const copy = translations[language];
      expect(copy["meta.title"]).toMatch(/j[uú]nior/i);
      expect(copy["meta.title"]).not.toMatch(/backend|\.net|typescript/i);
      const hero = Object.entries(copy).filter(([key]) => key.startsWith("hero.desc")).map(([, value]) => value).join(" ");
      expect(hero).not.toMatch(/\.net|typescript|cloud|sql/i);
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
