import activityData from "../data/github-activity.json";
import { GITHUB_URL } from "../data/links";
import { t, type Language } from "../i18n";
import type { ContributionLevel, GitHubActivitySnapshot } from "../lib/github-contributions";
import { playStardewSelect } from "../lib/sound";

const activity = activityData as GitHubActivitySnapshot;

const MONTH_LABELS: Record<Language, readonly string[]> = {
	en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
	es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
	pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

const LEVEL_STYLES: Record<ContributionLevel, string> = {
	0: "bg-foreground/[0.06]",
	1: "bg-emerald-500/30 dark:bg-emerald-500/25",
	2: "bg-emerald-500/50 dark:bg-emerald-500/45",
	3: "bg-emerald-500/75 dark:bg-emerald-500/70",
	4: "bg-emerald-600 dark:bg-emerald-400",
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

/**
 * Displays verified GitHub contribution history synced from github.com/D-MachadoDev.
 */
export function GitHubActivityCard({ language }: { language: Language }) {
	const weeks = activity.weeks;
	const markers = buildMonthMarkers(weeks, language);

	if (weeks.length === 0) return null;

	return (
		<section aria-labelledby="github-activity-heading" className="mt-12 border-b border-foreground/10 pb-10">
			<div className="grid gap-6 lg:grid-cols-[200px_1fr] lg:items-start lg:gap-8">
				<div>
					<p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
						{t(language, "about.githubBadge")}
					</p>
					<h2
						id="github-activity-heading"
						className="mt-2 font-sans text-base font-medium text-foreground"
					>
						{t(language, "about.githubTitle")}
					</h2>
					<p className="mt-1 font-mono text-[11px] tabular-nums text-muted">
						{activity.totalContributions} {t(language, "about.githubSummary")}
					</p>
					<a
						href={GITHUB_URL}
						target="_blank"
						rel="noopener noreferrer"
						onClick={() => playStardewSelect()}
						className="tactile mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground"
					>
						<span>@{activity.username}</span>
						<span aria-hidden="true">↗</span>
					</a>
				</div>

				<div className="min-w-0 rounded-xl border border-foreground/10 bg-foreground/[0.015] p-4 sm:p-5">
					<div className="no-scrollbar overflow-x-auto pb-1">
						<div className="inline-flex min-w-max flex-col gap-1.5">
							<div
								className="relative h-4 font-mono text-[10px] text-muted/80"
								style={{ width: `${weeks.length * 13 - 3}px` }}
							>
								{markers.map((marker) => (
									<span
										key={`${marker.col}-${marker.label}`}
										className="absolute top-0"
										style={{ left: `${marker.col * 13}px` }}
									>
										{marker.label}
									</span>
								))}
							</div>

							<div className="flex gap-[3px]" role="img" aria-label={`${activity.totalContributions} ${t(language, "about.githubSummary")}`}>
								{weeks.map((week, wIdx) => (
									<div key={week[0]?.date ?? wIdx} className="flex flex-col gap-[3px]">
										{week.map((day) => (
											<span
												key={day.date}
												title={day.date}
												className={`h-[10px] w-[10px] rounded-[2px] ${LEVEL_STYLES[day.level]}`}
											/>
										))}
									</div>
								))}
							</div>
						</div>
					</div>

					<div className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] text-muted">
						<span className="tabular-nums">
							{t(language, "about.githubSynced")} {activity.syncedAt}
						</span>
						<div className="flex items-center gap-1.5">
							<span>{t(language, "about.githubLess")}</span>
							{([0, 1, 2, 3, 4] as const).map((lvl) => (
								<span
									key={lvl}
									aria-hidden="true"
									className={`h-[9px] w-[9px] rounded-[2px] ${LEVEL_STYLES[lvl]}`}
								/>
							))}
							<span>{t(language, "about.githubMore")}</span>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
