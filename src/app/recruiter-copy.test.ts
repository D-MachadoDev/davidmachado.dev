import { describe, expect, it } from "vitest";
import { languageOrder, translations } from "./i18n";

describe("recruiter-first public copy", () => {
  it("positions the developer as a software developer without junior or first-job framing", () => {
    const bannedTerms = /j[uú]nior|internship|prácticas|estágio|first (?:developer )?job|primer empleo|primeiro emprego/i;
    for (const language of languageOrder) {
      const copy = translations[language];
      expect(copy["hero.subtitle1"]).toBe({ en: "Software Developer", es: "Desarrollador de software", pt: "Desenvolvedor de software" }[language]);
      expect(copy["contact.tagline"]).toContain(copy["hero.subtitle1"]);
      expect(copy["meta.title"]).toContain(copy["hero.subtitle1"]);
      expect(copy["meta.title"]).not.toMatch(/backend|typescript/i);
      expect(Object.values(copy).join(" ")).not.toMatch(bannedTerms);
      expect(copy["hero.available"]).toMatch(/available|disponible|disponível/i);
      expect(copy["about.p3"]).toMatch(/build software|desarrollo software|desenvolvo software/i);
      expect(copy["about.p3"]).not.toMatch(/want to learn from code reviews|quiero aprender de las revisiones|quero aprender com revisões/i);
      const hero = Object.entries(copy).filter(([key]) => key.startsWith("hero.desc")).map(([, value]) => value).join(" ");
      expect(hero).toMatch(/build software|desarrollo software|desenvolvo software/i);
      expect(hero).not.toMatch(/full.stack|\.NET|React|PostgreSQL|TypeScript|cloud|web apps|aplica[cç][iõ]o?e?s? web/i);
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
