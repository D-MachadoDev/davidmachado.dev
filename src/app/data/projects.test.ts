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

	it("keeps ChefNutri marked as a private in-progress MVP without photos or live demo", () => {
		const chefnutri = projects.find((project) => project.id === "chefnutri");
		expect(chefnutri?.status).toBe("private");
		expect(chefnutri?.inConstruction).toBe(true);
		expect(chefnutri?.github).toBeUndefined();
		expect(chefnutri?.link).toBeUndefined();
		expect(chefnutri?.previewVideo).toBeUndefined();
		expect(chefnutri?.showcase).toBeUndefined();
		expect(chefnutri?.featureShowcases).toBeUndefined();
		for (const language of languages) {
			expect(chefnutri?.timeline?.[language]).toBeTruthy();
			expect(chefnutri?.description[language]).toMatch(/Neon Postgres/);
		}
	});

});
