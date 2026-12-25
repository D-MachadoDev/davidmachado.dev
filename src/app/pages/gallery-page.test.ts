import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RotatingQuote } from "../components/RotatingQuote";
import { certifications } from "../data/certifications";
import { HERO_QUOTES } from "../data/quotes";
import { GalleryPage } from "./GalleryPage";

describe("GalleryPage", () => {
  it("renders real education and the current course statuses without adding credentials", () => {
    const html = renderToString(createElement(GalleryPage, { language: "en" }));

    expect(html).toContain("Universidad Pascual Bravo");
    expect(html).toContain("Third semester · Expected graduation in mid-2028");
    for (const cert of certifications) {
      expect(html).toContain(cert.title);
      if (cert.status === "issued" && cert.credentialUrl) {
        expect(html).toContain(cert.credentialUrl);
      }
    }
    expect(html.match(/>in progress<\/span>/g)).toHaveLength(
      certifications.filter(({ status }) => status === "in-progress").length,
    );

    expect(html).not.toContain("/images/zentric/");
    expect(html).not.toContain("/images/faroo/");
    expect(html).not.toContain("/images/negozio/");
    expect(html).not.toContain("Edsger W. Dijkstra");
  });

  it("localizes certification headings in Spanish and Portuguese", () => {
    const esHtml = renderToString(createElement(GalleryPage, { language: "es" }));
    const ptHtml = renderToString(createElement(GalleryPage, { language: "pt" }));

    expect(esHtml).toContain("Aprendizaje y credenciales");
    expect(ptHtml).toContain("Aprendizado e credenciais");
    expect(esHtml).toContain("Tercer semestre · Graduación prevista a mediados de 2028");
    expect(ptHtml).toContain("Terceiro semestre · Conclusão prevista para meados de 2028");
  });

  it("keeps Pond quotes non-empty across languages and renders cleanly without undefined attribution", () => {
    for (const quote of HERO_QUOTES) {
      expect(quote.text.en.trim()).not.toBe("");
      expect(quote.text.es.trim()).not.toBe("");
      expect(quote.text.pt.trim()).not.toBe("");
    }

    const quoteHtml = renderToString(createElement(RotatingQuote, { language: "es" }));
    expect(quoteHtml).not.toContain("undefined");
  });
});
