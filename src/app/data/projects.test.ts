import { describe, expect, it } from "vitest";
import { projects } from "./projects";

const languages = ["en", "es", "pt"] as const;

describe("featured projects", () => {
	it("provides unique non-empty ids and valid optional index highlights", () => {
		expect(projects.length).toBeGreaterThan(0);
		expect(new Set(projects.map((project) => project.id)).size).toBe(
			projects.length,
		);
		for (const project of projects) {
			expect(project.id).toMatch(/^[a-z0-9-]+$/);
			const highlightIndex = project.indexHighlight ?? 0;
			expect(highlightIndex).toBeGreaterThanOrEqual(0);
			for (const language of languages) {
				expect(project.architectureHighlights[language][highlightIndex]).toBeTruthy();
			}
			if (project.aboutNote) {
				for (const language of languages) {
					expect(project.aboutNote.topic[language].trim().length).toBeGreaterThan(0);
					expect(project.aboutNote.text[language].trim().length).toBeGreaterThan(0);
				}
			}
		}
	});

	it("keeps ids and evidence labels unique and complete", () => {
		expect(new Set(projects.map((project) => project.id)).size).toBe(
			projects.length,
		);

		for (const project of projects) {
			expect(project.evidence.length).toBeGreaterThanOrEqual(3);

			for (const item of project.evidence) {
				expect(item.value.trim().length).toBeGreaterThan(0);
				for (const language of languages) {
					expect(item.label[language].trim().length).toBeGreaterThan(0);
				}
			}
		}
	});

	it("states where the evidence lives for every project", () => {
		for (const project of projects) {
			if (project.status === "open_source") {
				expect(project.github).toMatch(
					/^https:\/\/github\.com\/D-MachadoDev\/[\w.-]+$/,
				);
			} else {
				expect(project.github).toBeUndefined();
				if (project.link) {
					expect(project.link).toMatch(/^https:\/\/.+/);
				}
			}
		}
	});

	it("guides Faroo readers to the public catalog and keeps LeaseFlow unlisted", () => {
		const faroo = projects.find((project) => project.id === "faroo");
		expect(faroo?.status).toBe("case_study");
		expect(faroo?.link).toBe("https://faroo.tech/explorar");
		expect(faroo?.github).toBeUndefined();
		expect(faroo?.evidence.some((item) => item.value === "GitHub")).toBe(false);
		expect(projects.some((project) => project.id === "leaseflow")).toBe(false);
	});

	it("provides copy for every supported language", () => {
		for (const project of projects) {
			for (const language of languages) {
				expect(project.summary[language].trim().length).toBeGreaterThan(0);
				expect(project.description[language].trim().length).toBeGreaterThan(0);
				expect(project.architectureHighlights[language].length).toBeGreaterThan(
					0,
				);
			}
		}
	});

	it("does not carry retired or unverifiable claims", () => {
		const payload = JSON.stringify(projects).toLowerCase();
		const retired = [
			"virtualized",
			"redis",
			"cloud architect",
			"distributed",
		];

		for (const claim of retired) {
			expect(payload).not.toContain(claim);
		}
	});

	it("links Zentric evidence to inspectable artifacts rather than a stale count", () => {
		const zentric = projects.find((project) => project.id === "zentric");

		expect(zentric?.evidence.some((item) => item.value === "592")).toBe(false);
		expect(zentric?.evidence.some((item) => item.value === "GitHub")).toBe(true);
		expect(zentric?.tags).toContain(".NET");
		expect(zentric?.tags).toContain("C#");
		expect(zentric?.architectureBadge).toContain("Hexagonal");
	});
	it("keeps unsupported legal and performance assurances out of project copy", () => {
		const payload = JSON.stringify(projects);
		for (const claim of ["Ley 820", "Lei 820", "Ley 1581", "Lei 1581", "in seconds", "en segundos", "em segundos", "592"]) {
			expect(payload).not.toContain(claim);
		}
	});

	it("keeps all five approved projects in order with honest storage and preview labels", () => {
		expect(projects.map((p) => p.id)).toEqual([
			"zentric",
			"faroo",
			"roda",
			"chefnutri",
			"negozio",
		]);

		const faroo = projects.find((p) => p.id === "faroo");
		expect(JSON.stringify(faroo)).not.toContain("AWS S3");
		expect(JSON.stringify(faroo)).toContain("Cloudflare R2");

		const roda = projects.find((p) => p.id === "roda");
		expect(roda?.status).toBe("open_source");
		expect(roda?.title).toContain("Roda");
		expect(roda?.link).toBe("https://roda.davidmachado.dev");
		expect(roda?.github).toBe("https://github.com/D-MachadoDev/Roda");
		const rodaVisibleText = JSON.stringify({
			...roda,
			link: undefined,
			sections: roda?.sections?.map((section) =>
				section.kind === "evidence-ledger"
					? {
							...section,
							items: section.items.map((item) => ({ ...item, href: undefined })),
						}
					: section,
			),
		}).toLowerCase();
		expect(rodaVisibleText).not.toMatch(/ord(en|er)[ _-]*taller/);
		expect(rodaVisibleText).not.toContain("sqlite");
		expect(rodaVisibleText).not.toMatch(/\bsms\b/);
		expect(rodaVisibleText).not.toContain("indexeddb");
		expect(rodaVisibleText).not.toContain("/seguimiento/demo");

		const chefnutri = projects.find((p) => p.id === "chefnutri");
		expect(chefnutri?.status).toBe("case_study");
		expect(chefnutri?.inConstruction).toBe(false);
		expect(chefnutri?.link).toBe("https://chefnutriales.com");
		expect(chefnutri?.github).toBeUndefined();
		expect((chefnutri?.showcase ?? []).length).toBeGreaterThanOrEqual(4);
		for (const language of languages) {
			expect(chefnutri?.description[language]).toMatch(/Neon Postgres/);
		}

		const negozio = projects.find((p) => p.id === "negozio");
		expect(negozio?.status).toBe("private");
		expect(negozio?.link).toBe("https://temp-auth.react-directoriomvp.pages.dev/");
		for (const language of languages) {
			expect(negozio?.linkLabel?.[language]).toContain("temp-auth");
		}
	});

	it("differentiates alt text from caption across all showcase and section views", () => {
		for (const project of projects) {
			const views = [...(project.showcase ?? [])];
			for (const section of project.sections ?? []) {
				if (section.kind === "narrative" && section.stage) views.push(section.stage.view);
				if (section.kind === "switcher") views.push(...section.views);
			}
			for (const view of views) {
				for (const language of languages) {
					expect(view.alt[language].trim().length).toBeGreaterThan(0);
					expect(view.caption[language].trim().length).toBeGreaterThan(0);
					expect(view.alt[language].trim()).not.toBe(view.caption[language].trim());
				}
			}
		}
	});

});
