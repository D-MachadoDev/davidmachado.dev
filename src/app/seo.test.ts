import { describe, expect, it } from "vitest";
import { projects } from "./data/projects";
import {
	applySeoToHtml,
	buildSitemapXml,
	buildStructuredData,
	DEFAULT_ROBOTS,
	getSeoMetadata,
	prerenderRoutes,
	routePath,
	SITE_URL,
	staticRoutes,
	updateDocumentSeo,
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
			...projects.map((project) => `/projects/${project.id}`),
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
		expect(project.image).toBe(`${SITE_URL}/images/zentric/catalog-dark-current.webp`);
	});

	it("falls back to 404 metadata with noindex for an unknown project or notFound route", () => {
		const unknownProject = getSeoMetadata({ name: "project", id: "missing" }, "en");
		expect(unknownProject.title).toBe("404 — David Machado");
		expect(unknownProject.robots).toBe("noindex, nofollow");

		const notFound = getSeoMetadata({ name: "notFound" }, "es");
		expect(notFound.title).toBe("404 — David Machado");
		expect(notFound.robots).toBe("noindex, nofollow");
		expect(notFound.alternates).toBeUndefined();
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
		expect(sitemap).toContain(`<loc>${SITE_URL}/projects/roda</loc>`);
		expect(sitemap).toContain(`<loc>${SITE_URL}/es/projects/roda</loc>`);
		expect(sitemap).not.toContain("ordertaller");
		expect(sitemap).toContain(`<loc>${SITE_URL}/es</loc>`);
		expect(sitemap).toContain(`<loc>${SITE_URL}/es/about</loc>`);
		expect(sitemap).toContain(
			`<xhtml:link rel="alternate" hreflang="es" href="${SITE_URL}/es/about" />`,
		);
		expect(sitemap).toContain("<lastmod>2026-11-30</lastmod>");
	});

	it("updates og:locale:alternate dynamically and strips stale static alternates", () => {
		const templateWithAlternates = template.replace(
			'<meta property="og:locale" content="en_US" />',
			`<meta name="robots" content="${DEFAULT_ROBOTS}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:locale:alternate" content="es_CO" />
    <meta property="og:locale:alternate" content="pt_BR" />`,
		);

		const enHtml = applySeoToHtml(
			templateWithAlternates,
			getSeoMetadata({ name: "home" }, "en"),
		);
		expect(enHtml).toContain('<meta property="og:locale" content="en_US" />');
		expect(enHtml).toContain('<meta property="og:locale:alternate" content="es_CO" />');
		expect(enHtml).not.toContain('content="pt_BR"');

		const esHtml = applySeoToHtml(
			templateWithAlternates,
			getSeoMetadata({ name: "home" }, "es", { pathLanguage: "es" }),
		);
		expect(esHtml).toContain('<meta property="og:locale" content="es_CO" />');
		expect(esHtml).toContain('<meta property="og:locale:alternate" content="en_US" />');
		expect(esHtml).not.toContain('<meta property="og:locale:alternate" content="es_CO" />');
		expect(esHtml).not.toContain('content="pt_BR"');
	});

	it("writes noindex, nofollow and omits alternates for 404 HTML", () => {
		const templateWithRobots = template.replace(
			'<meta property="og:locale" content="en_US" />',
			`<meta name="robots" content="${DEFAULT_ROBOTS}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:locale:alternate" content="es_CO" />`,
		);
		const html = applySeoToHtml(
			templateWithRobots,
			getSeoMetadata({ name: "notFound" }, "en"),
		);

		expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
		expect(html).not.toContain('content="index, follow');
		expect(html).not.toContain('property="og:locale:alternate"');
		expect(html).not.toContain('hreflang="');
	});
});

describe("updateDocumentSeo", () => {
	it("updates robots, og:locale:alternate, and route JSON-LD during client navigation", () => {
		const originalDocument = globalThis.document;

		interface FakeElement {
			tagName: string;
			attrs: Record<string, string>;
			content: string;
			textContent: string;
			rel: string;
			hreflang: string;
			href: string;
			type: string;
			setAttribute: (name: string, value: string) => void;
			getAttribute: (name: string) => string | null;
			remove: () => void;
		}

		const headChildren: FakeElement[] = [];

		function createElement(tagName: string): FakeElement {
			const el: FakeElement = {
				tagName: tagName.toUpperCase(),
				attrs: {},
				content: "",
				textContent: "",
				rel: "",
				hreflang: "",
				href: "",
				type: "",
				setAttribute(name, value) {
					this.attrs[name] = value;
					if (name === "rel") this.rel = value;
					if (name === "hreflang") this.hreflang = value;
					if (name === "href") this.href = value;
					if (name === "content") this.content = value;
					if (name === "type") this.type = value;
				},
				getAttribute(name) {
					if (name === "rel") return this.rel || this.attrs.rel || null;
					if (name === "hreflang") return this.hreflang || this.attrs.hreflang || null;
					if (name === "href") return this.href || this.attrs.href || null;
					if (name === "content") return this.content || this.attrs.content || null;
					if (name === "type") return this.type || this.attrs.type || null;
					return this.attrs[name] ?? null;
				},
				remove() {
					const idx = headChildren.indexOf(this);
					if (idx !== -1) headChildren.splice(idx, 1);
				},
			};
			return el;
		}

		function matchesSelector(el: FakeElement, selector: string): boolean {
			const metaMatch = /^meta\[(name|property)="([^"]+)"\]$/.exec(selector);
			if (metaMatch) {
				return el.tagName === "META" && el.getAttribute(metaMatch[1]) === metaMatch[2];
			}
			if (selector === 'link[rel="canonical"]') {
				return el.tagName === "LINK" && el.getAttribute("rel") === "canonical";
			}
			if (selector === 'link[rel="alternate"][hreflang]') {
				return (
					el.tagName === "LINK" &&
					el.getAttribute("rel") === "alternate" &&
					Boolean(el.getAttribute("hreflang"))
				);
			}
			const hreflangMatch = /^link\[rel="alternate"\]\[hreflang="([^"]+)"\]$/.exec(
				selector,
			);
			if (hreflangMatch) {
				return (
					el.tagName === "LINK" &&
					el.getAttribute("rel") === "alternate" &&
					el.getAttribute("hreflang") === hreflangMatch[1]
				);
			}
			if (selector === 'script[data-route-seo="true"]') {
				return el.tagName === "SCRIPT" && el.getAttribute("data-route-seo") === "true";
			}
			return false;
		}

		const fakeDocument = {
			title: "",
			documentElement: { lang: "en" },
			head: {
				querySelector: (selector: string) =>
					headChildren.find((el) => matchesSelector(el, selector)) ?? null,
				querySelectorAll: (selector: string) =>
					headChildren.filter((el) => matchesSelector(el, selector)),
				append: (...nodes: FakeElement[]) => {
					headChildren.push(...nodes);
				},
			},
			createElement,
		};

		Object.defineProperty(globalThis, "document", {
			value: fakeDocument,
			configurable: true,
			writable: true,
		});

		try {
			updateDocumentSeo({ name: "project", id: "zentric" }, "es", {
				pathLanguage: "es",
			});

			const robotsAfterProject = fakeDocument.head.querySelector('meta[name="robots"]');
			expect(robotsAfterProject?.content).toBe(DEFAULT_ROBOTS);

			const alternatesAfterProject = fakeDocument.head.querySelectorAll(
				'meta[property="og:locale:alternate"]',
			);
			expect(alternatesAfterProject.map((el) => el.content)).toEqual(["en_US"]);

			const scriptAfterProject = fakeDocument.head.querySelector(
				'script[data-route-seo="true"]',
			);
			expect(scriptAfterProject).not.toBeNull();
			expect(scriptAfterProject?.textContent).toContain("SoftwareSourceCode");
			expect(scriptAfterProject?.textContent).toContain("/es/projects/zentric");

			updateDocumentSeo({ name: "notFound" }, "en");
			expect(fakeDocument.head.querySelector('meta[name="robots"]')?.content).toBe(
				"noindex, nofollow",
			);
			expect(
				fakeDocument.head.querySelectorAll('meta[property="og:locale:alternate"]'),
			).toHaveLength(0);
			expect(
				fakeDocument.head.querySelectorAll('link[rel="alternate"][hreflang]'),
			).toHaveLength(0);
			expect(
				fakeDocument.head.querySelector('script[data-route-seo="true"]'),
			).toBeNull();
		} finally {
			Object.defineProperty(globalThis, "document", {
				value: originalDocument,
				configurable: true,
				writable: true,
			});
		}
	});
});
