import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MedellinClock } from "../components/MedellinClock";
import { applyPlanetTheme, getPlanetTheme } from "./planet-theme";

describe("planet-theme", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it.each([
		{
			day: 0,
			date: new Date(2026, 11, 6),
			symbol: "☉",
			name: { en: "Sun", es: "Sol", pt: "Sol" },
			dark: { accent: "#E86F2C", selection: "rgba(232,111,44,0.28)" },
			light: { accent: "#B54708", selection: "rgba(181,71,8,0.16)" },
		},
		{
			day: 1,
			date: new Date(2026, 11, 7),
			symbol: "☽",
			name: { en: "Moon", es: "Luna", pt: "Lua" },
			dark: { accent: "#818CF8", selection: "rgba(129,140,248,0.28)" },
			light: { accent: "#4338CA", selection: "rgba(67,56,202,0.16)" },
		},
		{
			day: 2,
			date: new Date(2026, 11, 8),
			symbol: "♂",
			name: { en: "Mars", es: "Marte", pt: "Marte" },
			dark: { accent: "#EF4444", selection: "rgba(239,68,68,0.28)" },
			light: { accent: "#B91C1C", selection: "rgba(185,28,28,0.16)" },
		},
		{
			day: 3,
			date: new Date(2026, 11, 9),
			symbol: "☿",
			name: { en: "Mercury", es: "Mercurio", pt: "Mercúrio" },
			dark: { accent: "#2DD4BF", selection: "rgba(45,212,191,0.26)" },
			light: { accent: "#0F766E", selection: "rgba(15,118,110,0.16)" },
		},
		{
			day: 4,
			date: new Date(2026, 11, 10),
			symbol: "♃",
			name: { en: "Jupiter", es: "Júpiter", pt: "Júpiter" },
			dark: { accent: "#60A5FA", selection: "rgba(96,165,250,0.28)" },
			light: { accent: "#1D4ED8", selection: "rgba(29,78,216,0.16)" },
		},
		{
			day: 5,
			date: new Date(2026, 11, 11),
			symbol: "♀",
			name: { en: "Venus", es: "Venus", pt: "Vênus" },
			dark: { accent: "#34D399", selection: "rgba(52,211,153,0.26)" },
			light: { accent: "#047857", selection: "rgba(4,120,87,0.16)" },
		},
		{
			day: 6,
			date: new Date(2026, 11, 12),
			symbol: "♄",
			name: { en: "Saturn", es: "Saturno", pt: "Saturno" },
			dark: { accent: "#FBBF24", selection: "rgba(251,191,36,0.26)" },
			light: { accent: "#92400E", selection: "rgba(180,83,9,0.16)" },
		},
	])("returns planetary theme for day $day ($name.en)", ({ date, ...expected }) => {
		expect(getPlanetTheme(date)).toEqual(expected);
	});

	it("defaults to current date when called without arguments", () => {
		const theme = getPlanetTheme();
		expect(theme.day).toBeGreaterThanOrEqual(0);
		expect(theme.day).toBeLessThanOrEqual(6);
		expect(theme.symbol.length).toBeGreaterThan(0);
	});

	it("is a safe no-op when document is undefined", () => {
		vi.stubGlobal("document", undefined);
		expect(() => applyPlanetTheme("dark", new Date(2026, 11, 6))).not.toThrow();
	});

	it("updates --accent, --primary, --ring, and --selection CSS custom properties for dark and light themes", () => {
		const properties = new Map<string, string>();
		const setProperty = vi.fn((name: string, value: string) => {
			properties.set(name, value);
		});

		vi.stubGlobal("document", {
			documentElement: {
				style: { setProperty },
			},
		});

		// Tuesday (Mars) dark
		applyPlanetTheme("dark", new Date(2026, 11, 8));
		expect(properties.get("--accent")).toBe("#C9A66B");
		expect(properties.get("--primary")).toBe("#C9A66B");
		expect(properties.get("--ring")).toBe("#C9A66B");
		expect(properties.get("--selection")).toBe("rgba(201,166,107,0.28)");

		// Friday (Venus) light
		applyPlanetTheme("light", new Date(2026, 11, 11));
		expect(properties.get("--accent")).toBe("#806039");
		expect(properties.get("--primary")).toBe("#806039");
		expect(properties.get("--ring")).toBe("#806039");
		expect(properties.get("--selection")).toBe("rgba(128,96,57,0.16)");
	});

	it("renders deterministic SSR output in MedellinClock without post-mount planet state", () => {
		const html = renderToString(createElement(MedellinClock));
		expect(html).toBe("<span>Medellín, Colombia · utc-5</span>");
	});
});
