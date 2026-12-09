import { useEffect, useRef } from "react";
import { AccordionPeekShowcase } from "../components/AccordionPeekShowcase";
import { ProjectCover } from "../components/ProjectCover";
import { ProjectLogo } from "../components/ProjectLogo";
import { ProjectNextPreview } from "../components/ProjectNextPreview";
import { Reveal } from "../components/Reveal";
import {
  CinematicHeroCollage,
  formatDemoHost,
  MeshStageBackdrop,
  ProjectFeatureShowcases,
} from "../components/ProjectShowcase";
import { projects, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { trackEvent } from "../lib/analytics";
import { GMAIL_COMPOSE_URL } from "../lib/mailto";
import { prefetchProjectGallery } from "../lib/prefetch-images";
import { playStardewNav, playStardewSelect } from "../lib/sound";
import { Link } from "../router";

const linkClass =
  "inline-flex items-center gap-2 font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground";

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

  useEffect(() => {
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

  const statusLabel = project.inConstruction
    ? t(language, "projects.statusBuilding")
    : project.status === "open_source"
      ? t(language, "projects.statusOpenSource")
      : t(language, "projects.statusPrivate");
  const status = project.license ? `${statusLabel} · ${project.license}` : statusLabel;
  const shortTitle = project.title.split(" — ")[0];

  return (
    <main id="main-content" className="pb-20">
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[75] h-[2px] origin-left bg-accent/85"
        style={{ transform: "scaleX(0)" }}
      />
      <section
        aria-label={project.title}
        className="relative w-full scroll-mt-20 overflow-hidden pt-20 sm:scroll-mt-24 sm:pt-24"
      >
        {project.showcase && project.showcase.length >= 3 ? (
          <CinematicHeroCollage project={project} language={language} />
        ) : (
          <div className="relative h-[280px] w-full overflow-hidden bg-[#07090e] sm:h-[380px] lg:h-[360px]">
            <MeshStageBackdrop accent={project.accent} />
            <ProjectCover
              project={project}
              className="relative h-full w-full opacity-90 mix-blend-screen"
            />
            <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-3 sm:left-8 sm:top-6">
              <ProjectLogo projectId={project.id} accent={project.accent} size="md" />
              <span className="font-sans text-xl font-medium tracking-tight text-white drop-shadow sm:text-2xl">
                {shortTitle}
              </span>
              {project.inConstruction && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-950/90 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  {t(language, "projects.buildingBadge")}
                </span>
              )}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-px -bottom-1 top-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(7,9,14,0.28) 0%, transparent 45%, color-mix(in srgb, var(--background) 85%, transparent) 84%, var(--background) 96%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-px -bottom-1 h-4 bg-background"
            />
          </div>
        )}
      </section>

      <div className="mx-auto max-w-[1200px] px-5 pt-4 sm:px-8 sm:pt-6">
        <Link
          href="/projects"
          onClick={() => playStardewNav()}
          className={`${linkClass} tactile`}
        >
          <span aria-hidden="true">←</span> {t(language, "projects.back")}
        </Link>

        <header className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                {t(language, "projects.caseStudy")}{" "}
                <span className="text-muted/40">/</span> {project.category}
              </p>
              {project.inConstruction && project.timeline && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-card px-2.5 py-0.5 font-mono text-[10px] lowercase text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
                  {project.timeline[language]}
                </span>
              )}
            </div>
            <h1 className="mt-4 text-balance font-sans text-[clamp(36px,5vw,64px)] font-medium leading-[0.98] tracking-[-0.04em]">
              {project.title}
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
              {project.summary[language]}
            </p>
            {(project.link || project.github || project.status === "private") && (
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
                    className="group/demo tactile inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-foreground px-4 py-2 font-mono text-[11px] font-medium lowercase text-background shadow-sm hover:-translate-y-0.5 hover:opacity-90 sm:min-h-0"
                  >
                    <span>{t(language, "projects.demo")}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block leading-none transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      playStardewSelect();
                      trackEvent("repo_click", { project: project.id });
                    }}
                    className="tactile inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-foreground/15 px-4 py-2 font-mono text-[11px] lowercase text-foreground hover:-translate-y-0.5 hover:border-foreground/45 hover:bg-foreground/[0.04] sm:min-h-0"
                  >
                    {t(language, "projects.openRepo")} <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.status === "private" && !project.github && (
                  <a
                    href={GMAIL_COMPOSE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tactile inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-foreground/15 px-4 py-2 font-mono text-[11px] lowercase text-foreground hover:-translate-y-0.5 hover:border-foreground/45 hover:bg-foreground/[0.04] sm:min-h-0"
                  >
                    {t(language, "projects.requestWalkthrough")} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:self-start lg:mt-1 border-t border-foreground/10 pt-6 font-mono text-[11px] sm:grid-cols-3">
            <div>
              <dt className="uppercase tracking-[0.14em] text-muted/80">
                {t(language, "projects.role")}
              </dt>
              <dd className="mt-1 leading-relaxed text-foreground">{project.role}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.14em] text-muted/80">
                {t(language, "projects.year")}
              </dt>
              <dd className="mt-1 text-foreground">{project.year}</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="uppercase tracking-[0.14em] text-muted/80">
                {t(language, "projects.status")}
              </dt>
              <dd className="mt-1 text-foreground">{status}</dd>
            </div>
          </dl>
        </header>

        <Reveal className="mt-14 border-t border-foreground/10 pt-12">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              01 / {t(language, "projects.overview")}
            </h2>
            <p className="mt-4 text-pretty text-base leading-relaxed text-muted">
              {project.description[language]}
            </p>

            <h2 className="mt-12 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              02 / {t(language, "projects.decisions")}
            </h2>
            <ol className="mt-4">
              {project.architectureHighlights[language].map((item, itemIndex) => (
                <li
                  key={item}
                  className="flex gap-4 border-b border-foreground/10 py-4 text-sm leading-relaxed text-muted"
                >
                  <span className="font-mono text-[10px] text-muted/50">
                    {String(itemIndex + 1).padStart(2, "0")}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>

          <aside>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              03 / {t(language, "projects.evidence")}
            </h2>
            <dl className="mt-4 border-y border-foreground/10">
              {project.evidence.map((item) => (
                <div
                  key={item.value}
                  className="flex items-baseline justify-between gap-4 border-b border-foreground/10 py-3 last:border-b-0"
                >
                  <dt className="text-xs leading-relaxed text-muted">{item.label[language]}</dt>
                  <dd className="font-mono text-lg text-foreground">{item.value}</dd>
                </div>
              ))}
            </dl>

            <h2 className="mt-10 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              04 / {t(language, "projects.stack")}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-foreground/10 px-2 py-1 font-mono text-[10px] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>

            {project.github && (
              <>
                <h2 className="mt-10 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  05 / {t(language, "projects.links")}
                </h2>
                <div className="mt-4 flex flex-col gap-2.5">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {t(language, "projects.openRepo")} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </>
            )}
            {!project.github && project.status === "private" && (
              <>
                <h2 className="mt-10 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  05 / {t(language, "projects.links")}
                </h2>
                <div className="mt-4 flex flex-col gap-2.5">
                  <a
                    href={GMAIL_COMPOSE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {t(language, "projects.requestWalkthrough")}{" "}
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </>
            )}
          </aside>
        </div>
        </Reveal>

        {project.showcase && project.showcase.length >= 2 && (
          <Reveal delayMs={40}>
            <section className="mt-16 border-t border-foreground/10 pt-12">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                06 / {t(language, "projects.liveViews")}
              </h2>
              <AccordionPeekShowcase project={project} language={language} />
            </section>
          </Reveal>
        )}

        {project.featureShowcases && project.featureShowcases.length > 0 && (
          <Reveal delayMs={60}>
          <section className="mt-16 border-t border-foreground/10 pt-12">
            <h2 className="mb-8 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {`${project.showcase && project.showcase.length >= 2 ? "07" : "06"} / ${t(language, "projects.architectureViews")}`}
            </h2>
            <ProjectFeatureShowcases
              features={project.featureShowcases}
              accent={project.accent}
              language={language}
              sectionNumber={project.showcase && project.showcase.length >= 2 ? "07" : "06"}
            />
          </section>
          </Reveal>
        )}

        {(project.link || project.github) && (
          <Reveal delayMs={80}>
          <section className="relative mt-16 overflow-hidden rounded-xl border border-border bg-card p-6 text-foreground sm:p-8">
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  {t(language, "projects.tryLive")}
                </p>
                <p className="mt-1.5 font-sans text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                  {project.title.split(" — ")[0]}
                </p>
                {project.link && (
                  <p className="mt-1 truncate font-mono text-[11px] text-muted">
                    {formatDemoHost(project.link)}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playStardewSelect()}
                    className="group/demo tactile inline-flex min-h-[44px] items-center gap-2 rounded-md bg-foreground px-4 py-2 font-medium lowercase text-background shadow-xs hover:-translate-y-0.5 hover:opacity-90 sm:min-h-0"
                  >
                    <span>{t(language, "projects.demo")}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playStardewSelect()}
                    className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-md border border-foreground/20 px-4 py-2 lowercase text-foreground hover:-translate-y-0.5 hover:border-foreground/45 hover:bg-foreground/[0.04] sm:min-h-0"
                  >
                    {t(language, "projects.openRepo")} <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.status === "private" && !project.github && (
                  <a
                    href={GMAIL_COMPOSE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playStardewSelect()}
                    className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-md border border-foreground/20 px-4 py-2 lowercase text-foreground hover:-translate-y-0.5 hover:border-foreground/45 hover:bg-foreground/[0.04] sm:min-h-0"
                  >
                    {t(language, "projects.requestWalkthrough")} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </section>
          </Reveal>
        )}

        <nav
          aria-label={t(language, "a11y.projectNav")}
          className="mt-16 grid grid-cols-2 items-end gap-6 border-t border-foreground/10 pt-8"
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
              className="group mt-2.5 inline-flex max-w-full items-baseline gap-2.5"
            >
              <span
                aria-hidden="true"
                className="font-mono text-base text-muted transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-foreground sm:text-lg"
              >
                ←
              </span>
              <span className="truncate font-sans text-xl tracking-tight transition-colors group-hover:text-muted sm:text-3xl">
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
