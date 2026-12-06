export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
	date: string;
	level: ContributionLevel;
	count?: number;
}

export interface GitHubActivityStats {
	longestStreak: number;
	activeDays: number;
	busiestDay: { date: string; count: number } | null;
}

export interface GitHubActivitySnapshot {
	username: string;
	totalContributions: number;
	syncedAt: string;
	weeks: ContributionDay[][];
	stats?: GitHubActivityStats;
}

const TD_REGEX = /<td\b[^>]*\bdata-date="([^"]+)"[^>]*>/g;
const LEVEL_REGEX = /\bdata-level="([0-4])"/;
const ID_POS_REGEX = /\bid="(contribution-day-component-(\d+)-(\d+))"/;
const TOOLTIP_REGEX = /<tool-tip\b[^>]*\bfor="(contribution-day-component-\d+-\d+)"[^>]*>([^<]+)<\/tool-tip>/g;
const TOOLTIP_COUNT_REGEX = /^([\d,]+)\s+contributions?\b/i;
const TOTAL_REGEX = /([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i;

function clampLevel(raw: string | undefined): ContributionLevel {
	const parsed = Number(raw);
	if (parsed === 1 || parsed === 2 || parsed === 3 || parsed === 4) {
		return parsed;
	}
	return 0;
}

function parseTooltipCount(label: string): number | undefined {
	const trimmed = label.trim();
	if (/^no\s+contributions?\b/i.test(trimmed)) return 0;
	const match = TOOLTIP_COUNT_REGEX.exec(trimmed);
	if (!match) return undefined;
	const parsed = Number(match[1].replace(/,/g, ""));
	return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Derives longest streak, active days, and busiest day from chronological contribution weeks.
 */
export function computeGitHubStats(weeks: ContributionDay[][]): GitHubActivityStats {
	const days = weeks
		.flat()
		.slice()
		.sort((a, b) => a.date.localeCompare(b.date));

	let longestStreak = 0;
	let runningStreak = 0;
	let activeDays = 0;
	let busiestDay: { date: string; count: number } | null = null;

	for (const day of days) {
		const isActive = day.count !== undefined ? day.count > 0 : day.level > 0;
		if (isActive) {
			activeDays += 1;
			runningStreak += 1;
			if (runningStreak > longestStreak) {
				longestStreak = runningStreak;
			}
		} else {
			runningStreak = 0;
		}

		if (typeof day.count === "number" && day.count > 0) {
			if (!busiestDay || day.count > busiestDay.count) {
				busiestDay = { date: day.date, count: day.count };
			}
		}
	}

	return {
		longestStreak,
		activeDays,
		busiestDay,
	};
}

/**
 * Parses GitHub's server-rendered contribution calendar HTML fragment into weekly columns
 * ordered chronologically, including per-day contribution counts and derived progress stats.
 */
export function parseGitHubContributionsHtml(
	html: string,
	username: string,
	syncedAt = new Date().toISOString().slice(0, 10),
): GitHubActivitySnapshot {
	const tooltipCounts = new Map<string, number>();
	for (const match of html.matchAll(TOOLTIP_REGEX)) {
		const id = match[1];
		const count = parseTooltipCount(match[2]);
		if (count !== undefined) {
			tooltipCounts.set(id, count);
		}
	}

	const columns = new Map<number, { row: number; day: ContributionDay }[]>();
	const fallbackDays: ContributionDay[] = [];
	let summedCount = 0;

	for (const match of html.matchAll(TD_REGEX)) {
		const tag = match[0];
		const date = match[1];
		const levelMatch = LEVEL_REGEX.exec(tag);
		const level = clampLevel(levelMatch?.[1]);
		const posMatch = ID_POS_REGEX.exec(tag);
		const count = posMatch ? tooltipCounts.get(posMatch[1]) : undefined;
		if (typeof count === "number") {
			summedCount += count;
		}

		const day: ContributionDay = count !== undefined ? { date, level, count } : { date, level };

		if (posMatch) {
			const row = Number(posMatch[2]);
			const col = Number(posMatch[3]);
			const list = columns.get(col) ?? [];
			list.push({ row, day });
			columns.set(col, list);
		} else {
			fallbackDays.push(day);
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

	const totalMatch = TOTAL_REGEX.exec(html);
	const totalContributions = totalMatch
		? Number(totalMatch[1].replace(/,/g, "")) || 0
		: summedCount;

	return {
		username,
		totalContributions,
		syncedAt,
		weeks,
		stats: computeGitHubStats(weeks),
	};
}
