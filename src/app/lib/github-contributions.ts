export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
	date: string;
	level: ContributionLevel;
}

export interface GitHubActivitySnapshot {
	username: string;
	totalContributions: number;
	syncedAt: string;
	weeks: ContributionDay[][];
}

const TD_REGEX = /<td\b[^>]*\bdata-date="([^"]+)"[^>]*>/g;
const LEVEL_REGEX = /\bdata-level="([0-4])"/;
const ID_POS_REGEX = /\bid="contribution-day-component-(\d+)-(\d+)"/;
const TOTAL_REGEX = /([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i;

function clampLevel(raw: string | undefined): ContributionLevel {
	const parsed = Number(raw);
	if (parsed === 1 || parsed === 2 || parsed === 3 || parsed === 4) {
		return parsed;
	}
	return 0;
}

/**
 * Parses GitHub's server-rendered contribution calendar HTML fragment into weekly columns
 * ordered chronologically so it can render natively without external runtime calls.
 */
export function parseGitHubContributionsHtml(
	html: string,
	username: string,
	syncedAt = new Date().toISOString().slice(0, 10),
): GitHubActivitySnapshot {
	const totalMatch = TOTAL_REGEX.exec(html);
	const totalContributions = totalMatch
		? Number(totalMatch[1].replace(/,/g, "")) || 0
		: 0;

	const columns = new Map<number, { row: number; day: ContributionDay }[]>();
	const fallbackDays: ContributionDay[] = [];

	for (const match of html.matchAll(TD_REGEX)) {
		const tag = match[0];
		const date = match[1];
		const levelMatch = LEVEL_REGEX.exec(tag);
		const level = clampLevel(levelMatch?.[1]);
		const posMatch = ID_POS_REGEX.exec(tag);

		if (posMatch) {
			const row = Number(posMatch[1]);
			const col = Number(posMatch[2]);
			const list = columns.get(col) ?? [];
			list.push({ row, day: { date, level } });
			columns.set(col, list);
		} else {
			fallbackDays.push({ date, level });
		}
	}

	const weeks: ContributionDay[][] = [];
	if (columns.size > 0) {
		const sortedCols = Array.from(columns.keys()).sort((a, b) => a - b);
		for (const col of sortedCols) {
			const entries = columns.get(col) ?? [];
			entries.sort((a, b) => a.row - b.row);
			weeks.push(entries.map((entry) => entry.day));
		}
	} else if (fallbackDays.length > 0) {
		fallbackDays.sort((a, b) => a.date.localeCompare(b.date));
		for (let i = 0; i < fallbackDays.length; i += 7) {
			weeks.push(fallbackDays.slice(i, i + 7));
		}
	}

	return {
		username,
		totalContributions,
		syncedAt,
		weeks,
	};
}
