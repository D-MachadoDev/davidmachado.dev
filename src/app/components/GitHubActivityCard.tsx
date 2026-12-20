import { type CSSProperties, memo, type KeyboardEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import activityData from "../data/github-activity.json";
import { GITHUB_URL } from "../data/links";
import { t, type Language } from "../i18n";
import {
	computeGitHubStats,
	type ContributionDay,
	type GitHubActivitySnapshot,
} from "../lib/github-contributions";
import { playStardewSelect } from "../lib/sound";

const initialSnapshot = activityData as GitHubActivitySnapshot;

const MONTH_LABELS: Record<Language, readonly string[]> = {
	en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
	es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
	pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

const DAY_SIZE = 32;
const DAY_GAP = 4;
const SSR_VISIBLE_WEEKS = 6;
const calendarStyle = {
	"--day-size": `${DAY_SIZE}px`,
	"--day-gap": `${DAY_GAP}px`,
} as CSSProperties;

function weekday(day: ContributionDay) {
	return new Date(day.date).getUTCDay();
}

function formatDayTooltip(day: ContributionDay, language: Language, dateFormatter: Intl.DateTimeFormat): string {
	const date = dateFormatter.format(new Date(day.date));
	if (typeof day.count !== "number") return `${t(language, "about.githubCountUnavailable")} · ${date}`;
	const unit = t(
		language,
		day.count === 1 ? "about.githubContributionSingular" : "about.githubContributionPlural",
	);
	return `${day.count} ${unit} · ${date}`;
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

const ContributionGrid = memo(function ContributionGrid({
	weeks,
	busiestDate,
	language,
	rangeLabel,
	selectedDate,
	dateFormatter,
	onSelectDay,
	onPreviewDay,
}: {
	weeks: GitHubActivitySnapshot["weeks"];
	busiestDate: string | undefined;
	language: Language;
	rangeLabel: string;
	selectedDate: string | undefined;
	dateFormatter: Intl.DateTimeFormat;
	onSelectDay: (date: string) => void;
	onPreviewDay: (date: string | undefined) => void;
}) {
	const [activeDate, setActiveDate] = useState<string>();
	const instructionsId = useId();
	const firstDay = weeks[0][0];
	const lastDay = weeks.at(-1)?.at(-1);
	const tabDate = weeks.some((week) => week.some((day) => day.date === activeDate))
		? activeDate
		: lastDay?.date;

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (!(event.target instanceof HTMLButtonElement)) return;
		const date = event.target.dataset.date;
		const weekIndex = weeks.findIndex((week) => week.some((day) => day.date === date));
		const week = weeks[weekIndex];
		const dayIndex = week?.findIndex((day) => day.date === date) ?? -1;
		if (!week || dayIndex < 0) return;

		let next: ContributionDay | undefined;
		switch (event.key) {
			case "ArrowUp":
				next = week[dayIndex - 1];
				break;
			case "ArrowDown":
				next = week[dayIndex + 1];
				break;
			case "ArrowLeft":
			case "ArrowRight": {
				const adjacent = weeks[weekIndex + (event.key === "ArrowLeft" ? -1 : 1)];
				next = adjacent?.find((day) => weekday(day) === weekday(week[dayIndex]))
					?? adjacent?.at(-1);
				break;
			}
			case "Home":
				next = firstDay;
				break;
			case "End":
				next = lastDay;
				break;
			default:
				return;
		}

		event.preventDefault();
		if (next) {
			event.currentTarget.querySelector<HTMLButtonElement>(
				`button[data-date="${CSS.escape(next.date)}"]`,
			)?.focus();
		}
	};

	let previousMonth = "";
	return (
		/* biome-ignore lint/a11y/useSemanticElements: contribution calendar is a non-form group of day buttons */
		<div role="group" aria-label={rangeLabel} aria-describedby={instructionsId}>
			<p id={instructionsId} className="sr-only">{t(language, "about.githubKeyboard")}</p>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: delegate keyboard movement from the native day buttons */}
			<div className="flex gap-(--day-gap)" onKeyDown={onKeyDown}>
				{weeks.map((week) => {
					const monthStart = week.find((day) => day.date.endsWith("-01")) ?? week[0];
					const month = monthStart.date.slice(0, 7);
					const label = month !== previousMonth
						? MONTH_LABELS[language][Number(month.slice(5)) - 1]
						: "";
					previousMonth = month;
					return (
						<div key={week[0].date} className="flex w-(--day-size) shrink-0 flex-col gap-1.5">
							<span aria-hidden="true" className="h-4 font-mono text-xs text-muted">
								{label}
							</span>
							<div className="grid grid-rows-[repeat(7,var(--day-size))] gap-(--day-gap)">
								{week.map((day) => {
									const isBusiest = busiestDate === day.date;
									const tooltip = formatDayTooltip(day, language, dateFormatter);
									return (
										<button
											key={day.date}
											type="button"
											data-date={day.date}
											aria-label={tooltip}
											aria-pressed={day.date === selectedDate}
											data-level={day.level}
											data-busiest={isBusiest || undefined}
											tabIndex={day.date === tabDate ? 0 : -1}
											style={{ gridRow: weekday(day) + 1 }}
											onFocus={() => {
												setActiveDate(day.date);
												onSelectDay(day.date);
												onPreviewDay(undefined);
											}}
											onClick={() => {
												setActiveDate(day.date);
												onSelectDay(day.date);
												onPreviewDay(undefined);
											}}
											onPointerEnter={(event) => {
												if (event.pointerType === "mouse") onPreviewDay(day.date);
											}}
											onPointerLeave={() => onPreviewDay(undefined)}
											className="github-day github-level appearance-none border-0 p-0 m-0 cursor-pointer flex items-center justify-center font-mono text-sm font-semibold tabular-nums leading-none"
										>
											{day.count === undefined ? "–" : day.count > 0 && (
												<span className={day.count >= 1000 ? "github-day-wide" : undefined}>
													{day.count}
												</span>
											)}
										</button>
									);
								})}
							</div>
						</div>
					);
				})}
			</div>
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
	const [selectedDate, setSelectedDate] = useState<string>();
	const [previewDate, setPreviewDate] = useState<string>();

	const [showYear, setShowYear] = useState(false);
	const [maxWeeks, setMaxWeeks] = useState(SSR_VISIBLE_WEEKS);
	const calendarId = useId();
	const viewportRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		const measure = () => {
			setMaxWeeks(Math.max(1, Math.floor((viewport.clientWidth + DAY_GAP) / (DAY_SIZE + DAY_GAP))));
		};
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(viewport);
		return () => observer.disconnect();
	}, []);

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

	const weeks = useMemo(() => activity.weeks.filter((week) => week.length > 0), [activity.weeks]);
	const visibleWeeks = useMemo(
		() => showYear ? weeks : weeks.slice(-maxWeeks),
		[showYear, weeks, maxWeeks],
	);
	const stats = useMemo(
		() => activity.stats ?? computeGitHubStats(weeks),
		[activity.stats, weeks],
	);
	const firstDay = visibleWeeks[0]?.[0];
	const lastDay = visibleWeeks.at(-1)?.at(-1);
	const dateFormatter = useMemo(() => new Intl.DateTimeFormat(language, {
		dateStyle: "medium",
		timeZone: "UTC",
	}), [language]);
	const selectedDay = visibleWeeks.find((week) => week.some((day) => day.date === selectedDate))
		?.find((day) => day.date === selectedDate) ?? lastDay;
	const previewDay = previewDate
		? visibleWeeks.find((week) => week.some((day) => day.date === previewDate))
			?.find((day) => day.date === previewDate)
		: undefined;

	useEffect(() => {
		const viewport = viewportRef.current;
		if (viewport) viewport.scrollLeft = showYear ? viewport.scrollWidth - viewport.clientWidth : 0;
	}, [showYear]);

	if (!firstDay || !lastDay) return null;

	const dateRange = dateFormatter.formatRange(new Date(firstDay.date), new Date(lastDay.date));
	const rangeLabel = `${t(language, showYear ? "about.githubFullPeriod" : "about.githubRecentPeriod")} · ${dateRange}`;

	return (
		<section aria-labelledby="github-activity-heading" className="mt-12 border-b border-foreground/10 pb-10">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h2
						id="github-activity-heading"
						tabIndex={-1}
						className="scroll-mt-24 font-sans text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
					>
						{t(language, "about.githubTitle")}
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
				</a>
			</div>

			<div className="mt-6 rounded-xl border border-foreground/10 bg-foreground/[0.015] p-4 sm:p-5">
				<h3 className="mb-2 font-mono text-xs text-muted">{t(language, "about.githubAnnualStats")}</h3>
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
						<dd className="mt-1 flex flex-wrap items-baseline gap-x-2 font-mono text-xl font-medium tabular-nums text-foreground sm:text-2xl">
							<span>{stats.busiestDay ? stats.busiestDay.count : "—"}</span>
							{stats.busiestDay && (
								<span className="text-[10px] font-normal text-muted">
									{dateFormatter.format(new Date(stats.busiestDay.date))}
								</span>
							)}
						</dd>
					</div>

					<div className="py-2 pl-4 sm:py-0 sm:pl-4">
						<dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
							{t(language, "about.githubTotal")}
						</dt>
						<dd className="mt-1 font-mono text-xl font-medium tabular-nums text-foreground sm:text-2xl">
							{activity.totalContributions.toLocaleString(language)}
						</dd>
					</div>
				</dl>

				<div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 font-mono text-xs text-muted">
					<p>{rangeLabel}</p>
					{(showYear || weeks.length > maxWeeks) && (
						<button
							type="button"
							aria-expanded={showYear}
							aria-controls={calendarId}
							onClick={() => {
								setPreviewDate(undefined);
								setShowYear((current) => !current);
							}}
							className="min-h-8 text-foreground underline decoration-accent underline-offset-4 hover:text-accent"
						>
							{t(language, showYear ? "about.githubShowRecent" : "about.githubShowYear")}
						</button>
					)}
				</div>

				<div id={calendarId} ref={viewportRef} style={calendarStyle} className="overflow-x-auto pb-1">
					<ContributionGrid
						weeks={visibleWeeks}
						busiestDate={stats.busiestDay?.date}
						rangeLabel={rangeLabel}
						language={language}
						selectedDate={selectedDay?.date}
						dateFormatter={dateFormatter}
						onSelectDay={setSelectedDate}
						onPreviewDay={setPreviewDate}
					/>
				</div>
				<div className="mt-3 grid min-h-14 items-center rounded-md border border-foreground/10 px-2 py-1.5 font-mono text-sm text-foreground">
					<p role="status" className={previewDay ? "sr-only" : undefined}>
						{selectedDay && formatDayTooltip(selectedDay, language, dateFormatter)}
					</p>
					{previewDay && <p aria-hidden="true">{formatDayTooltip(previewDay, language, dateFormatter)}</p>}
				</div>

				<div className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted">
					<span className="inline-flex min-w-0 items-center gap-2 tabular-nums">
						{fetchError ? (
							<span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-400">
								{t(language, "about.githubError")} {fetchError}
							</span>
						) : (
							<>
								<span>
									{t(language, "about.githubSynced")} {activity.syncedAt}
								</span>
								{isLive && (
									<span className="inline-flex items-center gap-1 text-emerald-800 dark:text-emerald-400">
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
										data-level={lvl}
										className="github-level size-3 rounded-sm"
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
