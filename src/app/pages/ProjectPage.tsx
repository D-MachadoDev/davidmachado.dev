import { useCallback, useEffect, useRef, useState } from "react";
import { AccordionPeekShowcase } from "../components/AccordionPeekShowcase";
import { CaseStudySections } from "../components/CaseStudySections";
import { MediaLightbox } from "../components/MediaLightbox";
import { ProjectCover } from "../components/ProjectCover";
import { ProjectNextPreview } from "../components/ProjectNextPreview";
import { ProjectPreview } from "../components/ProjectPreview";
import {
	ProjectFeatureShowcases,
	resolveViewChromeLabel,
	StageImage,
	WindowChrome,
} from "../components/ProjectShowcase";
import { Reveal } from "../components/Reveal";
import { projects, projectTerm, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { trackEvent } from "../lib/analytics";
import { CONTACT_MAILTO } from "../lib/mailto";
import { prefetchProjectGallery } from "../lib/prefetch-images";
import { playStardewNav, playStardewSelect } from "../lib/sound";
import { warmZentric } from "../lib/warm-zentric";
import { Link } from "../router";

const linkClass =
	"inline-flex min-h-11 items-center gap-2 font-mono text-xs lowercase text-muted transition-colors hover:text-foreground";

export function ProjectPage({
	project,
	language,
}: {
	project: Project;
	language: Language;
}) {
	const index = projects.findIndex((entry) => entry.id === project.id);
	const prev = projects[(index - 1 + projects.length) % projects.length];
	const prevShortTitle = prev.title.split(" — ")[0];
	const next = projects[(index + 1) % projects.length];
	const progressBarRef = useRef<HTMLDivElement | null>(null);
	const [heroLightboxOpen, setHeroLightboxOpen] = useState(false);
	const closeHeroLightbox = useCallback(() => setHeroLightboxOpen(false), []);

	useEffect(() => {
		if (project.id === "zentric") warmZentric();
		prefetchProjectGallery(project);
		let rafId = 0;
		const applyProgress = () => {
			rafId = 0;
			const bar = progressBarRef.current;
			if (!bar) return;
			const scrollable = document.documentElement.scrollHeight - window.innerHeight;
			const ratio = scrollable > 20 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
			bar.style.transform = `scaleX(${ratio})`;
		};
		const scheduleProgress = () => {
			if (rafId !== 0) return;
			rafId = window.requestAnimationFrame(applyProgress);
		};
		applyProgress();
		window.addEventListener("scroll", scheduleProgress, { passive: true });
		window.addEventListener("resize", scheduleProgress, { passive: true });
		return () => {
			if (rafId !== 0) window.cancelAnimationFrame(rafId);
			window.removeEventListener("scroll", scheduleProgress);
			window.removeEventListener("resize", scheduleProgress);
		};
	}, [project]);

	const statusLabels = {
		open_source: "projects.statusOpenSource",
		private: "projects.statusPrivate",
		case_study: "projects.statusCaseStudy",
	} as const;
	const statusLabel = t(
		language,
		project.inConstruction ? "projects.statusBuilding" : statusLabels[project.status],
	);
	const status = project.license ? `${statusLabel}, ${project.license}` : statusLabel;
	const shortTitle = project.title.split(" — ")[0];
	const poster = project.showcase?.[0];
	const previewPoster = project.previewPoster ?? poster?.src;
	const hasSections = Boolean(project.sections && project.sections.length > 0);
	const linkText = project.linkLabel?.[language] ?? t(language, "projects.tryLive");

	return (
		<main id="main-content" className="pb-24">
			<div
				ref={progressBarRef}
				aria-hidden="true"
				className="pointer-events-none fixed inset-x-0 top-0 z-[75] h-[2px] origin-left"
				style={{ transform: "scaleX(0)", backgroundColor: project.accent }}
			/>

			<div className="mx-auto max-w-[1104px] px-5 pt-24 sm:px-8 sm:pt-32">
				<div className="mx-auto max-w-[680px]">
					<Link
						href={`/projects#project-${project.id}`}
						onClick={() => playStardewNav()}
						className={`${linkClass} tactile`}
					>
						<span aria-hidden="true">←</span>
						<span>{t(language, "projects.back")}</span>
					</Link>

					<header className="mt-6">
						<h1 className="text-balance font-sans text-[clamp(2rem,4.4vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.035em] text-foreground">
							{shortTitle}
						</h1>
						<p className="mt-2 font-editorial text-lg leading-snug text-muted sm:text-xl">
							{project.title.includes(" — ") ? project.title.split(" — ")[1] : project.summary[language]}
						</p>
						<p className="mt-5 text-pretty text-[15px] leading-[1.7] text-muted sm:text-base">
							{project.description[language]}
						</p>

						<div className="mt-6 flex flex-wrap items-center gap-3">
							{project.link && (
								<a
									href={project.link}
									target="_blank"
									rel="noopener noreferrer"
									onClick={() => {
										playStardewSelect();
										trackEvent("demo_click", { project: project.id });
									}}
									className="tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-foreground bg-foreground px-4 font-mono text-xs text-background transition-opacity hover:opacity-90"
								>
									<span>{linkText}</span>
									<span aria-hidden="true">↗</span>
								</a>
							)}
							{project.github && (
								<a
									href={project.github}
									target="_blank"
									rel="noopener noreferrer"
									onClick={() => {
										playStardewSelect();
										trackEvent("github_click", { project: project.id });
									}}
									className="tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-4 font-mono text-xs text-foreground transition-colors hover:border-foreground/50"
								>
									<span>{t(language, "projects.openRepo")}</span>
									<span aria-hidden="true">↗</span>
								</a>
							)}
							{!project.link && !project.github && project.status === "private" && (
								<a
									href={CONTACT_MAILTO}
									onClick={() => playStardewSelect()}
									className="tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-4 font-mono text-xs text-foreground transition-colors hover:border-foreground/50"
								>
									{t(language, "projects.requestWalkthrough")}
								</a>
							)}
						</div>

						<dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 font-mono text-xs sm:grid-cols-3">
							<div>
								<dt className="text-[10px] uppercase tracking-[0.14em] text-muted">
									{t(language, "projects.year")}
								</dt>
								<dd className="mt-1 text-foreground">{project.year}</dd>
							</div>
							<div>
								<dt className="text-[10px] uppercase tracking-[0.14em] text-muted">
									{t(language, "projects.role")}
								</dt>
								<dd className="mt-1 text-foreground">{projectTerm(project.role, language)}</dd>
							</div>
							<div className="col-span-2 sm:col-span-1">
								<dt className="text-[10px] uppercase tracking-[0.14em] text-muted">
									{t(language, "projects.status")}
								</dt>
								<dd className="mt-1 text-foreground">{status}</dd>
							</div>
						</dl>
					</header>
				</div>

				{/* Lead wide visual stage */}
				<div className="mx-auto mt-10 w-full max-w-[1040px] sm:mt-12">
					{poster ? (
						<figure>
							<div className="overflow-hidden rounded-xl border border-border bg-[#0c1018] shadow-[0_28px_70px_-32px_rgba(0,0,0,0.5)]">
								<WindowChrome
									label={resolveViewChromeLabel(poster, language)}
									theme={poster.theme ?? "dark"}
									language={language}
								/>
								<button
									type="button"
									aria-label={`${t(language, "projects.openFullView")}: ${poster.caption[language]}`}
									onClick={() => {
										playStardewSelect();
										setHeroLightboxOpen(true);
									}}
									className="block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-[#0c1018] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
								>
									<StageImage
										src={poster.src}
										alt={poster.alt[language]}
										loading="eager"
										priority="high"
										fallbackLabel={t(language, "projects.imageUnavailable")}
										wrapperClassName="h-full w-full"
										className="block h-full w-full object-contain"
									/>
								</button>
							</div>
							<figcaption className="mx-auto mt-3 max-w-[680px] text-pretty text-sm leading-relaxed text-muted">
								{poster.caption[language]}
							</figcaption>
							<MediaLightbox
								views={[poster]}
								index={heroLightboxOpen ? 0 : null}
								language={language}
								onClose={closeHeroLightbox}
								onSelectIndex={() => {}}
							/>
						</figure>
					) : project.previewVideo && previewPoster ? (
						<ProjectPreview
							src={project.previewVideo}
							poster={previewPoster}
							title={shortTitle}
							language={language}
							eager
						/>
					) : (
						<div className="aspect-[16/10] overflow-hidden rounded-xl border border-border bg-[#0c1018]">
							<ProjectCover project={project} className="h-full w-full" />
						</div>
					)}
				</div>

				{/* Kairos-inspired structured editorial sections */}
				{hasSections && project.sections ? (
					<CaseStudySections
						project={project}
						sections={project.sections}
						language={language}
					/>
				) : (
					<>
						<Reveal delayMs={40}>
							<div className="mx-auto mt-16 max-w-[680px] space-y-6">
								<h2 className="font-sans text-xl font-medium tracking-[-0.025em] text-foreground sm:text-2xl">
									{t(language, "projects.decisions")}
								</h2>
								<ul className="divide-y divide-border border-y border-border text-sm leading-relaxed text-muted sm:text-[15px]">
									{project.architectureHighlights[language].map((item) => (
										<li key={item} className="py-3.5">{item}</li>
									))}
								</ul>
							</div>
						</Reveal>

						{project.showcase && project.showcase.length >= 2 && (
							<Reveal delayMs={60}>
								<section className="mx-auto mt-16 max-w-[1040px] border-t border-border pt-12">
									<h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
										{t(language, "projects.liveViews")}
									</h2>
									<AccordionPeekShowcase project={project} language={language} />
								</section>
							</Reveal>
						)}

						{project.featureShowcases && project.featureShowcases.length > 0 && (
							<Reveal delayMs={80}>
								<section className="mx-auto mt-16 max-w-[1040px] border-t border-border pt-12">
									<h2 className="mb-8 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
										{t(language, "projects.architectureViews")}
									</h2>
									<ProjectFeatureShowcases
										features={project.featureShowcases}
										language={language}
									/>
								</section>
							</Reveal>
						)}
					</>
				)}

				{/* Compact stack line in reading column */}
				<div className="mx-auto mt-16 max-w-[680px] border-t border-border pt-6">
					<p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
						{t(language, "projects.stack")}
					</p>
					<p className="mt-2 font-mono text-xs leading-relaxed text-muted">
						{project.tags.join(", ")}
					</p>
				</div>

				{/* Minimal previous / next navigation */}
				<nav
					aria-label={t(language, "a11y.projectNav")}
					className="mx-auto mt-16 grid max-w-[1040px] grid-cols-2 items-end gap-6 border-t border-border pt-8"
				>
					<div className="min-w-0">
						<p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
							{t(language, "projects.previous")}
						</p>
						<Link
							href={`/projects/${prev.id}`}
							data-project-accent={prev.accent}
							onMouseEnter={() => prefetchProjectGallery(prev)}
							onClick={() => playStardewNav()}
							className="group mt-2.5 inline-flex max-w-full items-center gap-3"
						>
							<span className="font-sans text-lg tracking-tight transition-colors group-hover:text-muted sm:text-2xl">
								<span aria-hidden="true" className="mr-1.5 text-muted">←</span>
								{prevShortTitle}
							</span>
						</Link>
					</div>

					<div className="flex min-w-0 flex-col items-end text-right">
						<p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
							{t(language, "projects.next")}
						</p>
						<ProjectNextPreview project={next} language={language} />
					</div>
				</nav>
			</div>
		</main>
	);
}
