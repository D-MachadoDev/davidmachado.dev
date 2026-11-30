import { type CSSProperties, useEffect, useState } from "react";
import { ProjectCover } from "../components/ProjectCover";
import { ProjectLogo } from "../components/ProjectLogo";
import {
  formatDemoHost,
  MeshStageBackdrop,
  ProjectThumbnailMosaic,
} from "../components/ProjectShowcase";
import { ProjectStackIcons } from "../components/TechIcons";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { GMAIL_COMPOSE_URL } from "../lib/mailto";
import { playUiClick } from "../lib/sound";
import { useWheelHorizontalScroll } from "../lib/use-wheel-horizontal-scroll";
import { Link } from "../router";

function StatusBadge({ project, language }: { project: Project; language: Language }) {
  if (project.inConstruction && project.timeline) {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] lowercase text-amber-800 dark:text-amber-300">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 motion-safe:animate-pulse dark:bg-amber-400" />
        <span>{project.timeline[language]}</span>
      </span>
    );
  }

  if (project.link) {
    return (
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group/demo tactile inline-flex min-h-[36px] max-w-full items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] lowercase text-emerald-800 hover:-translate-y-0.5 hover:border-emerald-500/60 hover:bg-emerald-500/15 dark:text-emerald-300 sm:min-h-0"
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 motion-safe:animate-pulse dark:bg-emerald-400" />
        <span className="font-medium">{t(language, "projects.demo")}</span>
        <span className="hidden max-w-[9.5rem] truncate text-[9px] opacity-75 lg:inline">
          · {formatDemoHost(project.link)}
        </span>
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
        >
          ↗
        </span>
      </a>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-foreground/15 bg-foreground/[0.04] px-2.5 py-1 font-mono text-[10px] lowercase text-muted">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted/70" />
      <span>{t(language, "projects.statusPrivateChip")}</span>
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
      className="card-stagger group flex w-full shrink-0 flex-col sm:w-[min(78vw,34rem)] md:w-[min(45vw,42rem)]"
    >
      <Link href={`/projects/${project.id}`} className="tactile block">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-foreground/10 bg-card transition-[border-color,box-shadow] duration-300 group-hover:border-foreground/25 group-hover:shadow-[0_22px_50px_-18px_rgba(0,0,0,0.45)] sm:aspect-auto sm:h-[min(54vh,28.5rem)]">
          {project.showcase?.[0] ? (
            <ProjectThumbnailMosaic project={project} language={language} />
          ) : (
            <div className="relative h-full w-full overflow-hidden bg-[#07090e]">
              <MeshStageBackdrop accent={project.accent} />
              <ProjectCover
                project={project}
                className="relative h-full w-full opacity-95 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-15 h-24 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
              />
              <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2.5 sm:left-6 sm:top-5">
                <ProjectLogo projectId={project.id} accent={project.accent} size="sm" />
                <span className="font-sans text-base font-medium tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-xl">
                  {shortTitle}
                </span>
              </div>
              <div className="pointer-events-none absolute right-4 top-4 z-20 flex items-center gap-2">
                {project.inConstruction ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-[#181206]/90 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-amber-300 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 motion-safe:animate-pulse" />
                    {t(language, "projects.buildingBadge")}
                  </span>
                ) : (
                  <span className="hidden rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[9px] tracking-[0.08em] text-white/85 backdrop-blur-md sm:inline-flex">
                    {project.architectureBadge}
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-background/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="scale-95 rounded-full border border-foreground/20 bg-background/90 px-4 py-2 font-mono text-[11px] lowercase text-foreground shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:scale-100">
              {t(language, "projects.viewCase")} <span aria-hidden="true">↗</span>
            </span>
          </div>
        </div>
      </Link>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-3.5">
        <Link href={`/projects/${project.id}`} className="block min-w-0">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-editorial text-[26px] leading-[1.05] text-foreground transition-colors duration-200 group-hover:text-foreground/80">
              {shortTitle}
            </h2>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {project.category} · {project.year}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-muted">
            {project.summary[language]}
          </p>
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/[0.08] pt-3">
          <ProjectStackIcons tags={project.tags} />

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge project={project} language={language} />
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="tactile inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-full border border-foreground/12 px-2.5 py-1 font-mono text-[10px] lowercase text-muted hover:border-foreground/35 hover:text-foreground sm:min-h-0"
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
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;

    const updateProgress = () => {
      const max = el.scrollWidth - el.clientWidth;
      setScrollProgress(max > 8 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0);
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
    <main id="main-content" className="min-h-[100dvh] pt-20 sm:pt-28">
      <h1 className="sr-only">
        {t(language, "projects.heading")} {t(language, "projects.headingAccent")}
      </h1>

      <div className="mx-auto max-w-[1600px] px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {t(language, "projects.badge")}{" "}
              <span className="text-foreground/80">
                / {String(projects.length).padStart(2, "0")}
              </span>
            </p>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="h-px w-20 overflow-hidden bg-foreground/12">
              <div
                className="h-full bg-accent transition-transform duration-150"
                style={{ transform: `scaleX(${Math.max(0.16, scrollProgress)})`, transformOrigin: "left" }}
              />
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px] text-muted">
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  scrollByCards(-1);
                }}
                aria-label="Scroll projects left"
                className="tactile inline-flex h-7 w-7 items-center justify-center rounded-full border border-foreground/12 hover:border-foreground/35 hover:text-foreground"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  scrollByCards(1);
                }}
                aria-label="Scroll projects right"
                className="tactile inline-flex h-7 w-7 items-center justify-center rounded-full border border-foreground/12 hover:border-foreground/35 hover:text-foreground"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>

      <section
        ref={stripRef}
        aria-label={t(language, "projects.badge")}
        className="no-scrollbar mt-6 flex flex-col gap-10 px-5 pb-12 sm:mt-8 sm:flex-row sm:gap-6 sm:overflow-x-auto sm:overscroll-x-contain sm:px-8 sm:pb-10"
      >
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} language={language} index={index} />
        ))}

        <div
          style={{ "--stagger-index": projects.length } as CSSProperties}
          className="card-stagger group relative flex aspect-[16/10] w-full shrink-0 flex-col justify-between overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] p-6 sm:aspect-auto sm:h-[min(54vh,28.5rem)] sm:w-[min(32vw,30rem)]"
        >
          <MeshStageBackdrop accent="#3B82F6" />
          <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
            <span>{t(language, "projects.allRepos")}</span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="transition-transform hover:-translate-y-0.5 hover:text-white"
            >
              ↗
            </a>
          </div>
          <div className="relative">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-editorial text-[clamp(30px,3.6vw,44px)] leading-none text-white/90 transition-colors hover:text-white"
            >
              D-MachadoDev
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">
              {t(language, "projects.allReposLede")}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 font-mono text-[11px] text-white/75">
              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/25 underline-offset-4 hover:text-white"
              >
                email ↗
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/25 underline-offset-4 hover:text-white"
              >
                linkedin ↗
              </a>
              <a
                href={CV_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/25 underline-offset-4 hover:text-white"
              >
                cv ↓
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
