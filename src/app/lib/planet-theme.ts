import type { Language } from "../i18n";
import type { Theme } from "../theme";

export type PlanetDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface PlanetPalette {
	accent: string;
	selection: string;
}

export interface PlanetTheme {
	day: PlanetDay;
	symbol: string;
	name: Record<Language, string>;
	dark: PlanetPalette;
	light: PlanetPalette;
}

// Planet names remain a small clock detail; the interface uses one calm,
// human-scale studio accent instead of changing colour every day.
const STUDIO_PALETTE: Record<Theme, PlanetPalette> = {
	dark: { accent: "#C9A66B", selection: "rgba(201,166,107,0.28)" },
	light: { accent: "#806039", selection: "rgba(128,96,57,0.16)" },
};

const PLANET_THEMES: Record<PlanetDay, PlanetTheme> = {
	0: {
		day: 0,
		symbol: "☉",
		name: { en: "Sun", es: "Sol", pt: "Sol" },
		dark: { accent: "#E86F2C", selection: "rgba(232,111,44,0.28)" },
		light: { accent: "#B54708", selection: "rgba(181,71,8,0.16)" },
	},
	1: {
		day: 1,
		symbol: "☽",
		name: { en: "Moon", es: "Luna", pt: "Lua" },
		dark: { accent: "#818CF8", selection: "rgba(129,140,248,0.28)" },
		light: { accent: "#4338CA", selection: "rgba(67,56,202,0.16)" },
	},
	2: {
		day: 2,
		symbol: "♂",
		name: { en: "Mars", es: "Marte", pt: "Marte" },
		dark: { accent: "#EF4444", selection: "rgba(239,68,68,0.28)" },
		light: { accent: "#B91C1C", selection: "rgba(185,28,28,0.16)" },
	},
	3: {
		day: 3,
		symbol: "☿",
		name: { en: "Mercury", es: "Mercurio", pt: "Mercúrio" },
		dark: { accent: "#2DD4BF", selection: "rgba(45,212,191,0.26)" },
		light: { accent: "#0F766E", selection: "rgba(15,118,110,0.16)" },
	},
	4: {
		day: 4,
		symbol: "♃",
		name: { en: "Jupiter", es: "Júpiter", pt: "Júpiter" },
		dark: { accent: "#60A5FA", selection: "rgba(96,165,250,0.28)" },
		light: { accent: "#1D4ED8", selection: "rgba(29,78,216,0.16)" },
	},
	5: {
		day: 5,
		symbol: "♀",
		name: { en: "Venus", es: "Venus", pt: "Vênus" },
		dark: { accent: "#34D399", selection: "rgba(52,211,153,0.26)" },
		light: { accent: "#047857", selection: "rgba(4,120,87,0.16)" },
	},
	6: {
		day: 6,
		symbol: "♄",
		name: { en: "Saturn", es: "Saturno", pt: "Saturno" },
		dark: { accent: "#FBBF24", selection: "rgba(251,191,36,0.26)" },
		light: { accent: "#92400E", selection: "rgba(180,83,9,0.16)" },
	},
};

/**
 * Returns the planetary accent theme corresponding to the local weekday of `date`.
 */
export function getPlanetTheme(date: Date = new Date()): PlanetTheme {
	const day = date.getDay() as PlanetDay;
	return PLANET_THEMES[day] ?? PLANET_THEMES[0];
}

/**
 * Applies the planetary accent CSS custom properties to the root element post-mount.
 */
export function applyPlanetTheme(theme: Theme, _date: Date = new Date()): void {
	if (typeof document === "undefined") return;
	const palette = STUDIO_PALETTE[theme];
	const rootStyle = document.documentElement.style;
	rootStyle.setProperty("--accent", palette.accent);
	rootStyle.setProperty("--primary", palette.accent);
	rootStyle.setProperty("--ring", palette.accent);
	rootStyle.setProperty("--selection", palette.selection);
}
