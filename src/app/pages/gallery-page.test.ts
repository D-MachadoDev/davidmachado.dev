import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RotatingQuote } from "../components/RotatingQuote";
import { certifications } from "../data/certifications";
import { HERO_QUOTES } from "../data/quotes";
import { GalleryPage } from "./GalleryPage";

describe("GalleryPage", () => {
  it("renders only certifications and credentials without project screenshots or quotes", () => {
    const html = renderToString(createElement(GalleryPage, { language: "en" }));

    for (const cert of certifications) {
      expect(html).toContain(cert.title);
    }

    expect(html).not.toContain("/images/zentric/");
    expect(html).not.toContain("/images/faroo/");
    expect(html).not.toContain("/images/negozio/");
    expect(html).not.toContain("Edsger W. Dijkstra");
  });

  it("localizes certification headings in Spanish and Portuguese", () => {
    const esHtml = renderToString(createElement(GalleryPage, { language: "es" }));
    const ptHtml = renderToString(createElement(GalleryPage, { language: "pt" }));

    expect(esHtml).toContain("Certificaciones y credenciales");
    expect(ptHtml).toContain("Certificações e credenciais");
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
