import { memo, useCallback, useEffect, useMemo, useState } from "react";
import activityData from "../data/github-activity.json";
import { GITHUB_URL } from "../data/links";
import { t, type Language } from "../i18n";
import {
	computeGitHubStats,
	type ContributionDay,
	type ContributionLevel,
	type GitHubActivitySnapshot,
} from "../lib/github-contributions";
import { playStardewSelect } from "../lib/sound";

const initialSnapshot = activityData as GitHubActivitySnapshot;

const MONTH_LABELS: Record<Language, readonly string[]> = {
	en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
	es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
	pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

const LEVEL_STYLES: Record<ContributionLevel, string> = {
	0: "bg-foreground/[0.06]",
	1: "bg-emerald-500/30 dark:bg-emerald-500/25",
	2: "bg-emerald-500/50 dark:bg-emerald-500/45",
	3: "bg-emerald-500/75 dark:bg-emerald-700",
	4: "bg-emerald-700 dark:bg-emerald-400",
};

const LEVEL_TEXT_STYLES: Record<ContributionLevel, string> = {
	0: "text-foreground",
	1: "text-emerald-950 dark:text-emerald-100",
	2: "text-emerald-950 dark:text-emerald-50",
	3: "text-emerald-950 dark:text-emerald-50",
	4: "text-white dark:text-emerald-950",
};

function buildMonthMarkers(weeks: GitHubActivitySnapshot["weeks"], language: Language) {
	const labels = MONTH_LABELS[language];
	const markers: { col: number; label: string }[] = [];
	let lastMonth = -1;
	let lastCol = -4;

	weeks.forEach((week, col) => {
		const anchor = week[0]?.date;
		if (!anchor) return;
		const monthIdx = Number(anchor.slice(5, 7)) - 1;
		if (monthIdx !== lastMonth && monthIdx >= 0 && monthIdx < 12) {
			if (col - lastCol >= 3) {
				markers.push({ col, label: labels[monthIdx] });
				lastCol = col;
			}
			lastMonth = monthIdx;
		}
	});

	return markers;
}

function formatDayTooltip(day: ContributionDay, language: Language): string {
	if (typeof day.count !== "number") return day.date;
	const unit = t(
		language,
		day.count === 1 ? "about.githubContributionSingular" : "about.githubContributionPlural",
	);
	return `${day.count} ${unit} · ${day.date}`;
}

export type LiveGitHubSyncResult =
	| { status: "live"; snapshot: GitHubActivitySnapshot }
	| { status: "unavailable" }
	| { status: "error"; message: string };

/**
 * Fetches live GitHub contribution data from `/api/github`.
 * Returns `unavailable` when the endpoint serves a non-JSON response (such as an SPA HTML fallback)
 * so callers can silently retain the bundled snapshot.
 */
export async function fetchLiveGitHubActivity(
	fetchImpl: typeof fetch = fetch,
): Promise<LiveGitHubSyncResult> {
	try {
		const res = await fetchImpl("/api/github");
		const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
		if (!contentType.includes("application/json")) {
			return { status: "unavailable" };
		}
		if (!res.ok) {
			return { status: "error", message: `GitHub API responded ${res.status}` };
		}
		const next = (await res.json()) as GitHubActivitySnapshot;
		if (Array.isArray(next?.weeks) && next.weeks.length > 0) {
			return { status: "live", snapshot: next };
		}
		return { status: "unavailable" };
	} catch (err) {
		return {
			status: "error",
			message: err instanceof Error ? err.message : "Unknown error fetching GitHub activity",
		};
	}
}

const WEEK_STRIDE = 24 + 3; // Day target plus column gap.

const ContributionGrid = memo(function ContributionGrid({
	weeks,
	busiestDate,
	totalContributions,
	language,
	dayByDate,
	onSelectDay,
}: {
	weeks: GitHubActivitySnapshot["weeks"];
	busiestDate: string | undefined;
	totalContributions: number;
	language: Language;
	dayByDate: Map<string, ContributionDay>;
	onSelectDay: (day: ContributionDay | null) => void;
}) {
	const selectFromTarget = (target: EventTarget | null) => {
		if (!(target instanceof HTMLElement)) return;
		const button = target.closest<HTMLButtonElement>("button[data-date]");
		const date = button?.dataset.date;
		if (!date) return;
		onSelectDay(dayByDate.get(date) ?? null);
	};

	return (
		/* biome-ignore lint/a11y/useSemanticElements: contribution grid is a non-form group of day buttons */
		<div
			className="flex gap-[3px]"
			role="group"
			aria-label={`${totalContributions} ${t(language, "about.githubSummary")}`}
			onMouseOver={(event) => selectFromTarget(event.target)}
			onFocus={(event) => selectFromTarget(event.target)}
			onMouseLeave={() => onSelectDay(null)}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) {
					onSelectDay(null);
				}
			}}
		>
			{weeks.map((week, wIdx) => (
				<div key={week[0]?.date ?? wIdx} className="flex flex-col gap-[3px]">
					{week.map((day) => {
						const count = day.count ?? 0;
						const isBusiest = count > 0 && busiestDate === day.date;
						const tooltip = formatDayTooltip(day, language);
						const textColor = count > 0 ? LEVEL_TEXT_STYLES[day.level] : "";
						const extra = [isBusiest ? "ring-1 ring-accent" : "", textColor]
							.filter(Boolean)
							.join(" ");
						return (
							<button
								key={day.date}
								type="button"
								data-date={day.date}
								aria-label={tooltip}
								title={tooltip}
								className={`appearance-none border-0 p-0 m-0 cursor-default size-[24px] rounded-full flex items-center justify-center font-mono text-[8px] font-medium leading-none ${LEVEL_STYLES[day.level]}${extra ? ` ${extra}` : ""}`}
							>
								{count > 0 ? count : ""}
							</button>
						);
					})}
				</div>
			))}
		</div>
	);
});

/**
 * Displays verified GitHub contribution history from `github-activity.json`
 * and hydrates live updates from `/api/github` when running on Cloudflare Workers.
 */
export function GitHubActivityCard({ language }: { language: Language }) {
	const [activity, setActivity] = useState<GitHubActivitySnapshot>(initialSnapshot);
	const [isLive, setIsLive] = useState(false);
	const [fetchError, setFetchError] = useState<string | null>(null);
	const [isRetrying, setIsRetrying] = useState(false);
	const [selectedDay, setSelectedDay] = useState<ContributionDay | null>(null);

	const applySyncResult = useCallback((result: LiveGitHubSyncResult) => {
		if (result.status === "live") {
			setActivity(result.snapshot);
			setIsLive(true);
			setFetchError(null);
			return;
		}
		setIsLive(false);
		setFetchError(result.status === "error" ? result.message : null);
	}, []);

	useEffect(() => {
		let cancelled = false;

		const syncLive = async () => {
			setFetchError(null);
			const result = await fetchLiveGitHubActivity();
			if (!cancelled) {
				applySyncResult(result);
			}
		};

		void syncLive();
		return () => {
			cancelled = true;
		};
	}, [applySyncResult]);

	const retry = async () => {
		setIsRetrying(true);
		setFetchError(null);
		try {
			const result = await fetchLiveGitHubActivity();
			applySyncResult(result);
		} finally {
			setIsRetrying(false);
		}
	};

	const weeks = activity.weeks;
	const markers = useMemo(() => buildMonthMarkers(weeks, language), [weeks, language]);
	const stats = useMemo(
		() => activity.stats ?? computeGitHubStats(weeks),
		[activity.stats, weeks],
	);
	const dayByDate = useMemo(() => {
		const map = new Map<string, ContributionDay>();
		for (const week of weeks) {
			for (const day of week) {
				map.set(day.date, day);
			}
		}
		return map;
	}, [weeks]);

	if (weeks.length === 0) return null;

	return (
		<section aria-labelledby="github-activity-heading" className="mt-12 border-b border-foreground/10 pb-10">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h2
						id="github-activity-heading"
						className="font-sans text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
					>
						<span className="font-editorial text-[1.12em] font-normal">GitHub</span>
						{` ${language === "en" ? "Activity" : language === "es" ? "en vivo" : "ao vivo"}`}
					</h2>
					<p className="mt-1 font-mono text-[11px] text-muted">
						{t(language, "about.githubSubtitle")}
					</p>
				</div>

				<a
					href={GITHUB_URL}
					target="_blank"
					rel="noopener noreferrer"
					onClick={() => playStardewSelect()}
					className="group nav-underline inline-flex items-center gap-1.5 font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground"
				>
					<span>{t(language, "about.githubViewProfile")}</span>
					<span
						aria-hidden="true"
						className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
					>
						↗
					</span>
				</a>
			</div>

			<div className="mt-6 rounded-xl border border-foreground/10 bg-foreground/[0.015] p-4 sm:p-5">
				<dl className="mb-5 grid grid-cols-2 divide-y divide-foreground/10 border-b border-foreground/10 pb-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
					<div className="py-2 pr-4 sm:py-0">
						<dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
							{t(language, "about.githubLongestStreak")}
						</dt>
						<dd className="mt-1 font-mono text-xl font-medium tabular-nums text-foreground sm:text-2xl">
							{stats.longestStreak}{" "}
							<span className="text-xs font-normal text-muted">
								{t(language, "about.githubDays")}
							</span>
						</dd>
					</div>

					<div className="py-2 pl-4 sm:px-4 sm:py-0">
						<dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
							{t(language, "about.githubActiveDays")}
						</dt>
						<dd className="mt-1 font-mono text-xl font-medium tabular-nums text-foreground sm:text-2xl">
							{stats.activeDays}
						</dd>
					</div>

					<div className="py-2 pr-4 sm:px-4 sm:py-0">
						<dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
							{t(language, "about.githubBusiestDay")}
						</dt>
						<dd className="mt-1 flex items-baseline gap-2 font-mono text-xl font-medium tabular-nums text-foreground sm:text-2xl">
							<span>{stats.busiestDay ? stats.busiestDay.count : "—"}</span>
							{stats.busiestDay && (
								<span className="text-[10px] font-normal text-muted">
									{stats.busiestDay.date.slice(5)}
								</span>
							)}
						</dd>
					</div>

					<div className="py-2 pl-4 sm:py-0 sm:pl-4">
						<dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
							{t(language, "about.githubTotal")}
						</dt>
						<dd className="mt-1 font-mono text-xl font-medium tabular-nums text-foreground sm:text-2xl">
							{activity.totalContributions.toLocaleString()}
						</dd>
					</div>
				</dl>

				<div className="no-scrollbar overflow-x-auto pb-1">
					<div className="inline-flex min-w-max flex-col gap-1.5">
						<div
							className="relative h-4 font-mono text-[10px] text-muted/80"
							style={{ width: `${weeks.length * WEEK_STRIDE - 3}px` }}
						>
							{markers.map((marker) => (
								<span
									key={`${marker.col}-${marker.label}`}
									className="absolute top-0"
									style={{ left: `${marker.col * WEEK_STRIDE}px` }}
								>
									{marker.label}
								</span>
							))}
						</div>

						<ContributionGrid
							weeks={weeks}
							busiestDate={stats.busiestDay?.date}
							totalContributions={activity.totalContributions}
							language={language}
							dayByDate={dayByDate}
							onSelectDay={setSelectedDay}
						/>
					</div>
				</div>

				<div className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] text-muted">
					<span className="inline-flex min-w-0 items-center gap-2 tabular-nums">
						{fetchError ? (
							<span className="inline-flex items-center gap-1 text-amber-500 dark:text-amber-400">
								<span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
								{t(language, "about.githubError")} {fetchError}
							</span>
						) : selectedDay ? (
							<span className="text-foreground">{formatDayTooltip(selectedDay, language)}</span>
						) : (
							<>
								<span>
									{t(language, "about.githubSynced")} {activity.syncedAt}
								</span>
								{isLive && (
									<span className="inline-flex items-center gap-1 text-emerald-500 dark:text-emerald-400">
										<span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
										{t(language, "about.githubLive")}
									</span>
								)}
							</>
						)}
					</span>
					<div className="flex items-center gap-1.5">
						{fetchError ? (
							<button
								onClick={retry}
								disabled={isRetrying}
								className="flex items-center gap-1 font-mono text-[10px] text-muted hover:text-foreground transition-colors disabled:opacity-50"
								aria-label={t(language, "about.githubRetry")}
							>
								{isRetrying ? (
									<span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-transparent border-t-current" />
								) : (
									<span>↻</span>
								)}
								{t(language, "about.githubRetry")}
							</button>
						) : (
							<>
								<span>{t(language, "about.githubLess")}</span>
								{([0, 1, 2, 3, 4] as const).map((lvl) => (
									<span
										key={lvl}
										aria-hidden="true"
										className={`h-2.5 w-2.5 rounded-full ${LEVEL_STYLES[lvl]}`}
									/>
								))}
								<span>{t(language, "about.githubMore")}</span>
							</>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}
