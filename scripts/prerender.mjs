import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const root = process.cwd();
const dist = join(root, "dist");
const server = await createServer({
	root,
	configFile: join(root, "vite.config.ts"),
	server: { middlewareMode: true },
	appType: "custom",
	optimizeDeps: { noDiscovery: true },
	logLevel: "error",
});

try {
	const [{ default: App }, { applySeoToHtml, buildSitemapXml, buildStructuredData, getSeoMetadata, prerenderRoutes }] =
		await Promise.all([
			server.ssrLoadModule("/src/app/App.tsx"),
			server.ssrLoadModule("/src/app/seo.ts"),
		]);
	const template = await readFile(join(dist, "index.html"), "utf8");
	const generated = [];

	for (const { path, route, language, pathLanguage } of prerenderRoutes) {
		const meta = getSeoMetadata(route, language, { pathLanguage });
		const ssrHtml = renderToString(
			createElement(App, { initialPath: path, initialLanguage: language }),
		);
		const html = applySeoToHtml(template, meta, {
			ssrHtml,
			structuredData: buildStructuredData(route, language, { pathLanguage }),
		});
		const output =
			path === "/"
				? join(dist, "index.html")
				: join(dist, `${path.replace(/^\//, "")}.html`);

		await mkdir(dirname(output), { recursive: true });
		await writeFile(output, html, "utf8");
		generated.push(path);
	}

	const notFoundMeta = getSeoMetadata({ name: "notFound" }, "en");
	const notFoundSsrHtml = renderToString(
		createElement(App, { initialPath: "/404", initialLanguage: "en" }),
	);
	const notFoundHtml = applySeoToHtml(template, notFoundMeta, {
		ssrHtml: notFoundSsrHtml,
	});
	await writeFile(join(dist, "404.html"), notFoundHtml, "utf8");

	const spanishNotFound = applySeoToHtml(template, getSeoMetadata({ name: "notFound" }, "es"), {
		ssrHtml: renderToString(createElement(App, { initialPath: "/es/404", initialLanguage: "es" })),
	});
	await mkdir(join(dist, "es"), { recursive: true });
	await writeFile(join(dist, "es", "404.html"), spanishNotFound, "utf8");

	await writeFile(join(dist, "sitemap.xml"), buildSitemapXml(), "utf8");

	console.log(
		`Prerendered ${generated.length} full-HTML SSR SEO documents + 404.html + sitemap.xml: ${generated.join(", ")}`,
	);
} finally {
	await server.close();
}
