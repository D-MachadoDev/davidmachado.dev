import { projects } from "./data/projects";
import { t, type Language } from "./i18n";
import type { PathLanguage, Route } from "./router";

const configuredSiteUrl = import.meta.env.VITE_SITE_URL?.trim();
export const SITE_URL = (
	configuredSiteUrl || "https://davidmachado.dev"
).replace(/\/+$/, "");
export const OG_IMAGE_PATH = "/og-image-v2.png";
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
export const DEFAULT_ROBOTS =
	"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

export interface SeoAlternates {
	en: string;
	es: string;
	xDefault: string;
}

export interface SeoOptions {
	pathLanguage?: PathLanguage;
}

export interface SeoMetadata {
	title: string;
	description: string;
	canonical: string;
	image: string;
	locale: string;
	htmlLang: Language;
	robots: string;
	alternates?: SeoAlternates;
}

export function routePath(
	route: Route,
	pathLanguage: PathLanguage = null,
): string {
	let basePath: string;
	switch (route.name) {
		case "home":
			basePath = "/";
			break;
		case "projects":
			basePath = "/projects";
			break;
		case "gallery":
			basePath = "/gallery";
			break;
		case "about":
			basePath = "/about";
			break;
		case "project":
			basePath = `/projects/${encodeURIComponent(route.id)}`;
			break;
		default:
			return "/404";
	}

	if (pathLanguage === "es") {
		return basePath === "/" ? "/es" : `/es${basePath}`;
	}
	return basePath;
}

export function getRouteAlternates(route: Route): SeoAlternates | undefined {
	if (route.name === "notFound") return undefined;
	const en = `${SITE_URL}${routePath(route)}`;
	const es = `${SITE_URL}${routePath(route, "es")}`;
	return { en, es, xDefault: en };
}

function localeFor(language: Language): string {
	if (language === "es") return "es_CO";
	if (language === "pt") return "pt_BR";
	return "en_US";
}

function getLocaleAlternates(meta: SeoMetadata): string[] {
	if (!meta.alternates) return [];
	if (meta.locale === "es_CO") return ["en_US"];
	if (meta.locale === "en_US") return ["es_CO"];
	return ["en_US", "es_CO"];
}

function notFoundMetadata(language: Language): SeoMetadata {
	return {
		title: `404 — David Machado`,
		description: t(language, "notFound.lede"),
		canonical: `${SITE_URL}/404`,
		image: OG_IMAGE_URL,
		locale: localeFor(language),
		htmlLang: language,
		robots: "noindex, nofollow",
	};
}

export function getSeoMetadata(
	route: Route,
	language: Language,
	options?: SeoOptions,
): SeoMetadata {
	const pathLanguage = options?.pathLanguage ?? null;
	const path = routePath(route, pathLanguage);

	if (route.name === "notFound") return notFoundMetadata(language);

	const alternates = getRouteAlternates(route);

	if (route.name === "project") {
		const project = projects.find((entry) => entry.id === route.id);
		if (!project) return notFoundMetadata(language);

		return {
			title: `${project.title.split(" — ")[0]} — David Machado`,
			description: project.summary[language],
			canonical: `${SITE_URL}${path}`,
			image: project.ogImage ? `${SITE_URL}${project.ogImage}` : OG_IMAGE_URL,
			locale: localeFor(language),
			htmlLang: language,
			robots: DEFAULT_ROBOTS,
			alternates,
		};
	}

	const titleKey =
		route.name === "home"
			? "meta.title"
			: route.name === "projects"
				? "meta.projects"
				: route.name === "gallery"
					? "meta.gallery"
					: "meta.about";

	const descriptionKey =
		route.name === "home"
			? "meta.description"
			: route.name === "projects"
				? "projects.subtitle"
				: route.name === "gallery"
					? "gallery.lede"
					: "about.p1";

	return {
		title: t(language, titleKey),
		description: t(language, descriptionKey),
		canonical: `${SITE_URL}${path}`,
		image: OG_IMAGE_URL,
		locale: localeFor(language),
		htmlLang: language,
		robots: DEFAULT_ROBOTS,
		alternates,
	};
}

export const staticRoutes: { path: string; route: Route }[] = [
	{ path: "/", route: { name: "home" } },
	{ path: "/projects", route: { name: "projects" } },
	...projects.map((project) => ({
		path: `/projects/${project.id}`,
		route: { name: "project", id: project.id } as const,
	})),
	{ path: "/gallery", route: { name: "gallery" } },
	{ path: "/about", route: { name: "about" } },
];

export const prerenderRoutes: {
	path: string;
	route: Route;
	language: "en" | "es";
	pathLanguage: PathLanguage;
}[] = [
	...staticRoutes.map(({ path, route }) => ({
		path,
		route,
		language: "en" as const,
		pathLanguage: null,
	})),
	...staticRoutes.map(({ route }) => ({
		path: routePath(route, "es"),
		route,
		language: "es" as const,
		pathLanguage: "es" as const,
	})),
];

function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

function replaceRequired(
	html: string,
	pattern: RegExp,
	replacement: string,
	label: string,
): string {
	if (!pattern.test(html)) {
		throw new Error(`SEO template is missing ${label}`);
	}
	return html.replace(pattern, replacement);
}

export function buildStructuredData(
	route: Route,
	language: Language,
	options?: SeoOptions,
): Record<string, unknown> {
	const pathLanguage = options?.pathLanguage ?? null;
	const meta = getSeoMetadata(route, language, options);
	const personRef = { "@id": `${SITE_URL}/#person` };

	if (route.name === "project") {
		const project = projects.find((entry) => entry.id === route.id);
		const shortTitle = project ? project.title.split(" — ")[0] : meta.title;
		return {
			"@context": "https://schema.org",
			"@graph": [
				{
					"@type": project?.github ? "SoftwareSourceCode" : "SoftwareApplication",
					name: project?.title ?? shortTitle,
					description: meta.description,
					url: meta.canonical,
					...(project?.github ? { codeRepository: project.github } : {}),
					...(project?.tags ? { programmingLanguage: project.tags } : {}),
					author: personRef,
				},
				{
					"@type": "BreadcrumbList",
					itemListElement: [
						{
							"@type": "ListItem",
							position: 1,
							name: language === "es" ? "Inicio" : "Home",
							item: `${SITE_URL}${routePath({ name: "home" }, pathLanguage)}`,
						},
						{
							"@type": "ListItem",
							position: 2,
							name: language === "es" ? "Proyectos" : "Projects",
							item: `${SITE_URL}${routePath({ name: "projects" }, pathLanguage)}`,
						},
						{ "@type": "ListItem", position: 3, name: shortTitle, item: meta.canonical },
					],
				},
			],
		};
	}

	if (route.name === "projects") {
		return {
			"@context": "https://schema.org",
			"@type": "CollectionPage",
			name: meta.title,
			description: meta.description,
			url: meta.canonical,
			inLanguage: language,
			mainEntity: {
				"@type": "ItemList",
				itemListElement: projects.map((project, idx) => ({
					"@type": "ListItem",
					position: idx + 1,
					name: project.title,
					url: `${SITE_URL}${routePath({ name: "project", id: project.id }, pathLanguage)}`,
				})),
			},
		};
	}

	return {
		"@context": "https://schema.org",
		"@type": route.name === "gallery" ? "CollectionPage" : "ProfilePage",
		name: meta.title,
		description: meta.description,
		url: meta.canonical,
		inLanguage: language,
		mainEntity: personRef,
	};
}

export function buildSitemapXml(
	lastmod = new Date().toISOString().slice(0, 10),
): string {
	const urls = prerenderRoutes
		.map(({ path, route }) => {
			const priority =
				route.name === "home"
					? "1.0"
					: route.name === "projects" || route.name === "about"
						? "0.9"
						: route.name === "project"
							? "0.8"
							: "0.7";
			const loc = `${SITE_URL}${path === "/" ? "/" : path}`;
			const alternates = getRouteAlternates(route);
			const alternateLines = alternates
				? [
						`    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(alternates.en)}" />`,
						`    <xhtml:link rel="alternate" hreflang="es" href="${escapeHtml(alternates.es)}" />`,
						`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(alternates.xDefault)}" />`,
					]
				: [];
			return [
				"  <url>",
				`    <loc>${escapeHtml(loc)}</loc>`,
				`    <lastmod>${lastmod}</lastmod>`,
				"    <changefreq>weekly</changefreq>",
				`    <priority>${priority}</priority>`,
				...alternateLines,
				"  </url>",
			].join("\n");
		})
		.join("\n");

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
		urls,
		"</urlset>",
		"",
	].join("\n");
}

export function applySeoToHtml(
	template: string,
	meta: SeoMetadata,
	options?: {
		ssrHtml?: string;
		structuredData?: Record<string, unknown>;
	},
): string {
	let html = template;
	const title = escapeHtml(meta.title);
	const description = escapeHtml(meta.description);
	const canonical = escapeHtml(meta.canonical);
	const image = escapeHtml(meta.image);
	const locale = escapeHtml(meta.locale);
	const htmlLang = escapeHtml(meta.htmlLang);

	html = html.replace(
		/<html([^>]*?)\slang="[^"]*"([^>]*)>/,
		`<html$1 lang="${htmlLang}"$2>`,
	);

	html = replaceRequired(
		html,
		/<title>[\s\S]*?<\/title>/,
		`<title>${title}</title>`,
		"title",
	);
	html = replaceRequired(
		html,
		/<meta name="description" content="[^"]*" \/>/,
		`<meta name="description" content="${description}" />`,
		"description",
	);
	html = replaceRequired(
		html,
		/<link rel="canonical" href="[^"]*" \/>/,
		`<link rel="canonical" href="${canonical}" />`,
		"canonical",
	);
	html = replaceRequired(
		html,
		/<meta property="og:title" content="[^"]*" \/>/,
		`<meta property="og:title" content="${title}" />`,
		"og:title",
	);
	html = replaceRequired(
		html,
		/<meta property="og:description" content="[^"]*" \/>/,
		`<meta property="og:description" content="${description}" />`,
		"og:description",
	);
	html = replaceRequired(
		html,
		/<meta property="og:url" content="[^"]*" \/>/,
		`<meta property="og:url" content="${canonical}" />`,
		"og:url",
	);
	html = replaceRequired(
		html,
		/<meta property="og:image" content="[^"]*" \/>/,
		`<meta property="og:image" content="${image}" />`,
		"og:image",
	);
	html = replaceRequired(
		html,
		/<meta property="og:image:secure_url" content="[^"]*" \/>/,
		`<meta property="og:image:secure_url" content="${image}" />`,
		"og:image:secure_url",
	);
	html = html.replace(
		/\s*<meta property="og:locale:alternate" content="[^"]*"[^>]*\/>/g,
		"",
	);
	const localeAlternates = getLocaleAlternates(meta);
	const localeMetaBlock = [
		`<meta property="og:locale" content="${locale}" />`,
		...localeAlternates.map(
			(alt) =>
				`    <meta property="og:locale:alternate" content="${escapeHtml(alt)}" />`,
		),
	].join("\n");
	html = replaceRequired(
		html,
		/<meta property="og:locale" content="[^"]*" \/>/,
		localeMetaBlock,
		"og:locale",
	);
	html = replaceRequired(
		html,
		/<meta name="twitter:title" content="[^"]*" \/>/,
		`<meta name="twitter:title" content="${title}" />`,
		"twitter:title",
	);
	html = replaceRequired(
		html,
		/<meta name="twitter:description" content="[^"]*" \/>/,
		`<meta name="twitter:description" content="${description}" />`,
		"twitter:description",
	);
	html = replaceRequired(
		html,
		/<meta name="twitter:image" content="[^"]*" \/>/,
		`<meta name="twitter:image" content="${image}" />`,
		"twitter:image",
	);

	html = html.replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*\/>/g, "");

	const headAdditions: string[] = [];
	const robotsTag = `<meta name="robots" content="${escapeHtml(meta.robots || DEFAULT_ROBOTS)}" />`;
	if (/<meta name="robots" content="[^"]*" \/>/.test(html)) {
		html = html.replace(/<meta name="robots" content="[^"]*" \/>/, robotsTag);
	} else {
		headAdditions.push(`    ${robotsTag}`);
	}
	if (meta.alternates) {
		headAdditions.push(
			`    <link rel="alternate" hreflang="en" href="${escapeHtml(meta.alternates.en)}" />`,
			`    <link rel="alternate" hreflang="es" href="${escapeHtml(meta.alternates.es)}" />`,
			`    <link rel="alternate" hreflang="x-default" href="${escapeHtml(meta.alternates.xDefault)}" />`,
		);
	}

	if (options?.structuredData) {
		const safeJson = JSON.stringify(options.structuredData).replaceAll("<", "\\u003c");
		headAdditions.push(
			`    <script type="application/ld+json" data-route-seo="true">${safeJson}</script>`,
		);
	}

	if (headAdditions.length > 0) {
		const block = `${headAdditions.join("\n")}\n  </head>`;
		html = html.replace(/<\/head>/, () => block);
	}

	if (options?.ssrHtml !== undefined) {
		html = html.replace(
			/<div id="root"><\/div>/,
			() => `<div id="root">${options.ssrHtml}</div>`,
		);
	}

	return html;
}

function setMeta(
	attribute: "name" | "property",
	key: string,
	content: string,
): void {
	const selector = `meta[${attribute}="${key}"]`;
	const existing = document.head.querySelector<HTMLMetaElement>(selector);
	if (existing) {
		existing.content = content;
		return;
	}

	const meta = document.createElement("meta");
	meta.setAttribute(attribute, key);
	meta.content = content;
	document.head.append(meta);
}

function setAlternateLink(hreflang: string, href: string): void {
	const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
	let link = document.head.querySelector<HTMLLinkElement>(selector);
	if (!link) {
		link = document.createElement("link");
		link.rel = "alternate";
		link.hreflang = hreflang;
		document.head.append(link);
	}
	link.href = href;
}

export function updateDocumentSeo(
	route: Route,
	language: Language,
	options?: SeoOptions,
): void {
	if (typeof document === "undefined") return;

	const meta = getSeoMetadata(route, language, options);
	document.title = meta.title;
	document.documentElement.lang = meta.htmlLang;

	setMeta("name", "robots", meta.robots || DEFAULT_ROBOTS);
	setMeta("name", "description", meta.description);
	setMeta("property", "og:title", meta.title);
	setMeta("property", "og:description", meta.description);
	setMeta("property", "og:url", meta.canonical);
	setMeta("property", "og:image", meta.image);
	setMeta("property", "og:image:secure_url", meta.image);
	setMeta("property", "og:locale", meta.locale);
	for (const el of document.head.querySelectorAll(
		'meta[property="og:locale:alternate"]',
	)) {
		el.remove();
	}
	for (const alt of getLocaleAlternates(meta)) {
		const altMeta = document.createElement("meta");
		altMeta.setAttribute("property", "og:locale:alternate");
		altMeta.content = alt;
		document.head.append(altMeta);
	}
	setMeta("name", "twitter:title", meta.title);
	setMeta("name", "twitter:description", meta.description);
	setMeta("name", "twitter:image", meta.image);

	let canonical = document.head.querySelector<HTMLLinkElement>(
		'link[rel="canonical"]',
	);
	if (!canonical) {
		canonical = document.createElement("link");
		canonical.rel = "canonical";
		document.head.append(canonical);
	}
	canonical.href = meta.canonical;

	if (meta.alternates) {
		setAlternateLink("en", meta.alternates.en);
		setAlternateLink("es", meta.alternates.es);
		setAlternateLink("x-default", meta.alternates.xDefault);
	} else {
		for (const el of document.head.querySelectorAll(
			'link[rel="alternate"][hreflang]',
		)) {
			el.remove();
		}
	}

	const isNotFound =
		route.name === "notFound" ||
		(route.name === "project" &&
			!projects.some((entry) => entry.id === route.id));
	let routeScript = document.head.querySelector<HTMLScriptElement>(
		'script[data-route-seo="true"]',
	);
	if (isNotFound) {
		routeScript?.remove();
	} else {
		const structuredData = buildStructuredData(route, language, options);
		if (!routeScript) {
			routeScript = document.createElement("script");
			routeScript.type = "application/ld+json";
			routeScript.setAttribute("data-route-seo", "true");
			document.head.append(routeScript);
		}
		routeScript.textContent = JSON.stringify(structuredData).replaceAll(
			"<",
			"\\u003c",
		);
	}
}
