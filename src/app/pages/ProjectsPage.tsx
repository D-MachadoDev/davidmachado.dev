import { type CSSProperties, useEffect, useState } from "react";
import { ProjectCover } from "../components/ProjectCover";
import {
  MeshStageBackdrop,
  ProjectThumbnailMosaic,
} from "../components/ProjectShowcase";
import { ProjectStackIcons } from "../components/TechIcons";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { GMAIL_COMPOSE_URL } from "../lib/mailto";
import { prefetchProjectCovers, prefetchProjectGallery } from "../lib/prefetch-images";
import { playStardewNav, playStardewSelect } from "../lib/sound";
import { useWheelHorizontalScroll } from "../lib/use-wheel-horizontal-scroll";
import { Link } from "../router";

function StatusBadge({ project, language }: { project: Project; language: Language }) {
  if (project.inConstruction && project.timeline) {
    return (
      <span className="inline-flex items-center whitespace-nowrap font-mono text-[10px] lowercase text-amber-700 dark:text-amber-300/90">
        {project.timeline[language]}
      </span>
    );
  }

  if (project.link) {
    return (
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => playStardewSelect()}
        className="group/demo tactile inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-md bg-foreground px-3.5 py-1.5 font-mono text-[11px] font-medium lowercase text-background shadow-xs hover:-translate-y-0.5 hover:opacity-90 sm:min-h-0"
      >
        <span>{t(language, "projects.demo")}</span>
        <svg
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
        >
          <path
            d="M3.25 8.75 8.75 3.25M4.5 3.25h4.25v4.25"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    );
  }

  return (
    <span className="inline-flex items-center whitespace-nowrap font-mono text-[10px] lowercase text-muted/80">
      {t(language, "projects.statusPrivateChip")}
    </span>
  );
}

function ProjectCard({
  project,
  language,
  index,
}: {
  project: Project;
  language: Language;
  index: number;
}) {
  const shortTitle = project.title.split(" — ")[0];

  return (
    <article
      style={{ "--stagger-index": index } as CSSProperties}
      data-project-accent={project.accent}
      onMouseEnter={() => prefetchProjectGallery(project)}
      onFocus={() => prefetchProjectGallery(project)}
      className="card-stagger group relative flex w-full shrink-0 flex-col sm:w-[min(78vw,34rem)] md:w-[min(44vw,39rem)]"
    >
      <div className="tactile relative aspect-[16/10] overflow-hidden rounded-xl border border-black/10 bg-card transition-colors duration-200 group-hover:border-foreground/25 group-focus-within:border-foreground/35 dark:border-white/10 sm:aspect-auto sm:h-[clamp(13rem,41vh,24rem)]">
        {project.showcase?.[0] ? (
          <ProjectThumbnailMosaic
            project={project}
            language={language}
            eager={index === 0}
          />
        ) : (
          <div className="relative h-full w-full overflow-hidden bg-[#07090e]">
            <MeshStageBackdrop accent={project.accent} />
            <ProjectCover
              project={project}
              className="relative h-full w-full opacity-95 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-background/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          <span className="scale-95 rounded-full border border-foreground/20 bg-background/95 px-4 py-2 font-mono text-[11px] lowercase text-foreground shadow-lg transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-focus-within:scale-100">
            {t(language, "projects.viewCase")} <span aria-hidden="true">↗</span>
          </span>
        </div>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-editorial text-[23px] leading-[1.05] text-foreground transition-colors duration-200 group-hover:text-foreground/80 sm:text-[26px]">
              <Link
                href={`/projects/${project.id}`}
                onClick={() => playStardewNav()}
                className="after:absolute after:inset-0 after:z-10 focus:outline-none"
              >
                {shortTitle}
              </Link>
            </h2>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {project.role} · {project.year}
            </span>
          </div>
          <p className="mt-1.5 max-w-xl text-sm leading-snug text-muted sm:line-clamp-2 sm:min-h-[2.45rem] sm:text-[13px]">
            {project.summary[language]}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/[0.08] pt-2.5">
          <ProjectStackIcons tags={project.tags} />

          <div className="relative z-20 flex flex-wrap items-center gap-2">
            <StatusBadge project={project} language={language} />
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playStardewSelect()}
                className="tactile inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-md border border-foreground/15 px-3 py-1.5 font-mono text-[11px] lowercase text-muted hover:border-foreground/35 hover:text-foreground sm:min-h-0"
              >
                {t(language, "projects.code")} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsPage({ language }: { language: Language }) {
  const stripRef = useWheelHorizontalScroll<HTMLDivElement>();
  const [scrollState, setScrollState] = useState({ progress: 0, canLeft: false, canRight: true });

  useEffect(() => {
    prefetchProjectCovers(projects);
  }, []);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;

    const updateProgress = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 8) {
        setScrollState({ progress: 0, canLeft: false, canRight: false });
        return;
      }
      setScrollState({
        progress: Math.min(1, Math.max(0, el.scrollLeft / max)),
        canLeft: el.scrollLeft > 12,
        canRight: el.scrollLeft < max - 12,
      });
    };

    updateProgress();
    el.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      el.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [stripRef]);

  const scrollByCards = (direction: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    const distance = Math.max(360, Math.round(el.clientWidth * 0.62)) * direction;
    el.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <main
      id="main-content"
      className="min-h-[100dvh] pt-20 pb-8 sm:flex sm:h-[100dvh] sm:flex-col sm:overflow-hidden sm:pt-24 sm:pb-5"
    >
      <div className="mx-auto w-full max-w-[1600px] shrink-0 px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="text-balance font-sans text-[clamp(26px,2.8vw,38px)] font-medium leading-[1.04] tracking-[-0.035em] text-foreground">
              {`${t(language, "projects.heading")} `}
              <span className="font-editorial text-[1.06em] text-accent">
                {t(language, "projects.headingAccent")}
              </span>
            </h1>
            <p className="mt-1.5 max-w-2xl text-pretty text-sm leading-snug text-muted">
              {t(language, "projects.subtitle")}
            </p>
          </div>

          <div className="hidden items-center pb-1 sm:flex">
            <div className="h-[2px] w-24 overflow-hidden rounded-full bg-foreground/12">
              <div
                className="h-full bg-accent transition-transform duration-150"
                style={{
                  transform: `scaleX(${Math.max(0.16, scrollState.progress)})`,
                  transformOrigin: "left",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-6 sm:mt-6 sm:flex sm:min-h-0 sm:flex-1 sm:items-start">
        <button
          type="button"
          onClick={() => {
            playStardewSelect();
            scrollByCards(-1);
          }}
          disabled={!scrollState.canLeft}
          aria-label={t(language, "a11y.scrollProjectsLeft")}
          className={`tactile absolute left-4 top-[calc(clamp(13rem,41vh,24rem)/2)] z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-background/95 text-foreground shadow-md backdrop-blur-md transition-[opacity,transform,border-color] duration-200 hover:scale-105 hover:border-foreground/35 sm:inline-flex ${
            scrollState.canLeft ? "opacity-95" : "pointer-events-none opacity-0"
          }`}
        >
          <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden="true">
            <path
              d="M10 3.5 5.5 8 10 12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => {
            playStardewSelect();
            scrollByCards(1);
          }}
          disabled={!scrollState.canRight}
          aria-label={t(language, "a11y.scrollProjectsRight")}
          className={`tactile absolute right-4 top-[calc(clamp(13rem,41vh,24rem)/2)] z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/15 bg-background/95 text-foreground shadow-md backdrop-blur-md transition-[opacity,transform,border-color] duration-200 hover:scale-105 hover:border-foreground/35 sm:inline-flex ${
            scrollState.canRight ? "opacity-95" : "pointer-events-none opacity-0"
          }`}
        >
          <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden="true">
            <path
              d="M6 3.5 10.5 8 6 12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <section
          ref={stripRef}
          aria-label={t(language, "projects.badge")}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              scrollByCards(1);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              scrollByCards(-1);
            }
          }}
          className="no-scrollbar flex flex-col gap-10 rounded-xl px-5 pb-12 sm:w-full sm:flex-row sm:items-stretch sm:gap-5 sm:overflow-x-auto sm:overflow-y-hidden sm:overscroll-x-contain sm:px-8 sm:pb-0"
        >
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} language={language} index={index} />
        ))}

        <div
          style={{ "--stagger-index": projects.length } as CSSProperties}
          className="card-stagger group relative flex aspect-[16/10] w-full shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-foreground/12 bg-gradient-to-br from-card via-card to-foreground/[0.03] p-6 text-foreground transition-colors duration-200 hover:border-foreground/25 sm:aspect-auto sm:h-auto sm:w-[min(32vw,28rem)] sm:self-stretch"
        >
          <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            <span>{t(language, "projects.allRepos")}</span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-end transition-transform hover:-translate-y-0.5 hover:text-foreground sm:min-h-0 sm:min-w-0"
            >
              ↗
            </a>
          </div>
          <div className="relative">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-editorial text-[clamp(30px,3.6vw,44px)] leading-none text-foreground transition-colors hover:text-accent"
            >
              D-MachadoDev
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              {t(language, "projects.allReposLede")}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 font-mono text-[11px] text-foreground/85">
              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center underline decoration-foreground/25 underline-offset-4 hover:text-foreground sm:min-h-0"
              >
                email ↗
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center underline decoration-foreground/25 underline-offset-4 hover:text-foreground sm:min-h-0"
              >
                linkedin ↗
              </a>
              <a
                href={CV_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center underline decoration-foreground/25 underline-offset-4 hover:text-foreground sm:min-h-0"
              >
                cv ↓
              </a>
            </div>
          </div>
        </div>
        </section>
      </div>
    </main>
  );
}
