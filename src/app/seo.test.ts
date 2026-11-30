import { describe, expect, it } from "vitest";
import {
	applySeoToHtml,
	buildSitemapXml,
	buildStructuredData,
	getSeoMetadata,
	OG_IMAGE_URL,
	prerenderRoutes,
	routePath,
	SITE_URL,
	staticRoutes,
} from "./seo";

const template = `<!doctype html>
<html lang="en">
  <head>
    <title>Old title</title>
    <meta name="description" content="Old description" />
    <link rel="canonical" href="https://old.example/" />
    <meta property="og:title" content="Old title" />
    <meta property="og:description" content="Old description" />
    <meta property="og:url" content="https://old.example/" />
    <meta property="og:image" content="https://old.example/image.png" />
    <meta property="og:image:secure_url" content="https://old.example/image.png" />
    <meta property="og:locale" content="en_US" />
    <meta name="twitter:title" content="Old title" />
    <meta name="twitter:description" content="Old description" />
    <meta name="twitter:image" content="https://old.example/image.png" />
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

describe("routePath", () => {
	it("maps app routes to canonical paths", () => {
		expect(routePath({ name: "home" })).toBe("/");
		expect(routePath({ name: "projects" })).toBe("/projects");
		expect(routePath({ name: "project", id: "zentric" })).toBe(
			"/projects/zentric",
		);
		expect(routePath({ name: "gallery" })).toBe("/gallery");
		expect(routePath({ name: "about" })).toBe("/about");
	});
});

describe("static SEO routes", () => {
	it("covers every indexable route once", () => {
		const paths = staticRoutes.map((entry) => entry.path);

		expect(new Set(paths).size).toBe(paths.length);
		expect(paths).toEqual([
			"/",
			"/projects",
			"/projects/zentric",
			"/projects/faroo",
			"/projects/negozio",
			"/projects/traza-ai",
			"/projects/chefnutri",
			"/projects/retail-analytics",
			"/gallery",
			"/about",
		]);
	});
	it("builds Spanish /es paths and self-canonical localized metadata", () => {
		expect(routePath({ name: "home" }, "es")).toBe("/es");
		expect(routePath({ name: "projects" }, "es")).toBe("/es/projects");
		expect(routePath({ name: "project", id: "zentric" }, "es")).toBe(
			"/es/projects/zentric",
		);

		const esHome = getSeoMetadata({ name: "home" }, "es", {
			pathLanguage: "es",
		});
		expect(esHome.canonical).toBe(`${SITE_URL}/es`);
		expect(esHome.htmlLang).toBe("es");
		expect(esHome.locale).toBe("es_CO");
		expect(esHome.alternates).toEqual({
			en: `${SITE_URL}/`,
			es: `${SITE_URL}/es`,
			xDefault: `${SITE_URL}/`,
		});
		expect(prerenderRoutes.length).toBe(staticRoutes.length * 2);
	});
});

describe("getSeoMetadata", () => {
	it("uses localized metadata and canonical URLs", () => {
		const home = getSeoMetadata({ name: "home" }, "es");
		const projects = getSeoMetadata({ name: "projects" }, "en");
		const project = getSeoMetadata({ name: "project", id: "zentric" }, "en");

		expect(home.canonical).toBe(`${SITE_URL}/`);
		expect(home.locale).toBe("es_CO");
		expect(projects.canonical).toBe(`${SITE_URL}/projects`);
		expect(project.title).toBe("Zentric — David Machado");
		expect(project.canonical).toBe(`${SITE_URL}/projects/zentric`);
		expect(project.image).toBe(OG_IMAGE_URL);
	});

	it("falls back to 404 metadata for an unknown project", () => {
		expect(getSeoMetadata({ name: "project", id: "missing" }, "en").title).toBe(
			"404 — David Machado",
		);
	});
});

describe("applySeoToHtml", () => {
	it("replaces every route-level SEO tag", () => {
		const meta = getSeoMetadata({ name: "project", id: "zentric" }, "en");
		const html = applySeoToHtml(template, meta);

		expect(html).toContain(`<title>${meta.title}</title>`);
		expect(html).toContain(`href="${meta.canonical}"`);
		expect(html).toContain(`content="${meta.description}"`);
		expect(html).toContain(`content="${meta.image}"`);
		expect(html).not.toContain("https://old.example/");
	});

	it("updates html lang and injects hreflang alternates for /es pages", () => {
		const route = { name: "about" } as const;
		const meta = getSeoMetadata(route, "es", { pathLanguage: "es" });
		const html = applySeoToHtml(template, meta, {
			ssrHtml: "<h1>Sobre mí</h1>",
			structuredData: buildStructuredData(route, "es", { pathLanguage: "es" }),
		});

		expect(html).toContain('<html lang="es">');
		expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/es/about" />`);
		expect(html).toContain(
			`<link rel="alternate" hreflang="en" href="${SITE_URL}/about" />`,
		);
		expect(html).toContain(
			`<link rel="alternate" hreflang="es" href="${SITE_URL}/es/about" />`,
		);
		expect(html).toContain(
			`<link rel="alternate" hreflang="x-default" href="${SITE_URL}/about" />`,
		);
	});

	it("fails loudly when the HTML template loses a required tag", () => {
		expect(() => applySeoToHtml("<title>Only title</title>", getSeoMetadata({ name: "home" }, "en"))).toThrow(
			"SEO template is missing description",
		);
	});

	it("injects SSR HTML and route structured data plus builds a complete bilingual sitemap", () => {
		const route = { name: "project", id: "zentric" } as const;
		const meta = getSeoMetadata(route, "en");
		const html = applySeoToHtml(template, meta, {
			ssrHtml: "<h1>Zentric</h1>",
			structuredData: buildStructuredData(route, "en"),
		});

		expect(html).toContain('<div id="root"><h1>Zentric</h1></div>');
		expect(html).toContain('data-route-seo="true"');
		expect(html).toContain("SoftwareSourceCode");

		const sitemap = buildSitemapXml("2026-11-30");
		expect(sitemap).toContain(`<loc>${SITE_URL}/projects/zentric</loc>`);
		expect(sitemap).toContain(`<loc>${SITE_URL}/es</loc>`);
		expect(sitemap).toContain(`<loc>${SITE_URL}/es/about</loc>`);
		expect(sitemap).toContain(
			`<xhtml:link rel="alternate" hreflang="es" href="${SITE_URL}/es/about" />`,
		);
		expect(sitemap).toContain("<lastmod>2026-11-30</lastmod>");
	});
});
