import { type CSSProperties, useMemo, useState } from "react";
import { ProjectCover } from "../components/ProjectCover";
import { ProjectLogo } from "../components/ProjectLogo";
import {
  formatDemoHost,
  MeshStageBackdrop,
  ProjectThumbnailMosaic,
} from "../components/ProjectShowcase";
import { GITHUB_URL } from "../data/links";
import { projects, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { useWheelHorizontalScroll } from "../lib/use-wheel-horizontal-scroll";
import { Link } from "../router";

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
      className="card-stagger group flex w-full shrink-0 flex-col sm:w-[min(35vw,33rem)]"
    >
      <Link href={`/projects/${project.id}`} className="tactile block">
        <div className="relative aspect-[3/2] overflow-hidden rounded-lg border border-foreground/10 bg-card transition-[border-color,box-shadow] duration-300 group-hover:border-foreground/25 group-hover:shadow-[0_22px_50px_-18px_rgba(0,0,0,0.45)] sm:aspect-auto sm:h-[min(48vh,25.5rem)]">
          {project.showcase?.[0] ? (
            <ProjectThumbnailMosaic project={project} language={language} />
          ) : (
            <div className="relative h-full w-full overflow-hidden bg-[#07090e]">
              <MeshStageBackdrop accent={project.accent} />
              <ProjectCover
                project={project}
                className="relative h-full w-full opacity-95 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-2.5 sm:left-6 sm:top-6">
                <ProjectLogo projectId={project.id} accent={project.accent} size="sm" />
                <span className="font-sans text-lg font-medium tracking-tight text-white drop-shadow-sm sm:text-xl">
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
            <span className="rounded-full border border-foreground/20 bg-background/90 px-4 py-2 font-mono text-[11px] lowercase text-foreground shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:scale-100 scale-95">
              {t(language, "projects.viewCase")} <span aria-hidden="true">↗</span>
            </span>
          </div>
        </div>
      </Link>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-3.5">
        <Link href={`/projects/${project.id}`} className="block min-w-0">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-sans text-[20px] font-medium tracking-tight text-foreground transition-colors duration-200 group-hover:text-foreground/80">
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

        <div className="flex flex-wrap items-center gap-2 pt-0.5 font-mono text-[11px]">
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group/demo tactile inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-500/35 bg-foreground px-3.5 py-1.5 lowercase text-background shadow-[0_6px_18px_-6px_rgba(16,185,129,0.38)] hover:-translate-y-0.5 hover:border-emerald-400/70 hover:shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]"
            >
              <span className="flex h-2 w-2 shrink-0 items-center justify-center rounded-full bg-emerald-400/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
              </span>
              <span className="shrink-0 font-medium">{t(language, "projects.demo")}</span>
              <span className="hidden max-w-[10.5rem] truncate text-[10px] opacity-70 lg:inline">
                · {formatDemoHost(project.link)}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
              >
                ↗
              </span>
            </a>
          ) : project.inConstruction && project.timeline ? (
            <Link
              href={`/projects/${project.id}`}
              className="tactile inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-[#181206] px-3 py-1.5 lowercase text-amber-300 shadow-sm hover:-translate-y-0.5 hover:border-amber-400/70"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400 motion-safe:animate-pulse" />
              <span>{project.timeline[language]}</span>
            </Link>
          ) : null}

          <Link
            href={`/projects/${project.id}`}
            className="tactile inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3.5 py-1.5 lowercase text-foreground hover:-translate-y-0.5 hover:border-foreground/45 hover:bg-foreground/[0.04]"
          >
            {t(language, "projects.viewCase")} <span aria-hidden="true">→</span>
          </Link>

          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 lowercase text-muted hover:text-foreground"
            >
              {t(language, "projects.code")} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

type ProjectFilter = "all" | "live" | "open_source";

export function ProjectsPage({ language }: { language: Language }) {
  const stripRef = useWheelHorizontalScroll<HTMLDivElement>();
  const [filter, setFilter] = useState<ProjectFilter>("all");

  const visibleProjects = useMemo(() => {
    if (filter === "live") return projects.filter((project) => Boolean(project.link));
    if (filter === "open_source")
      return projects.filter((project) => project.status === "open_source");
    return projects;
  }, [filter]);

  const counts = useMemo(
    () => ({
      all: projects.length,
      live: projects.filter((project) => Boolean(project.link)).length,
      open_source: projects.filter((project) => project.status === "open_source").length,
    }),
    [],
  );

  const filterButtons: { id: ProjectFilter; label: string; count: number }[] = [
    { id: "all", label: t(language, "projects.filterAll"), count: counts.all },
    { id: "live", label: t(language, "projects.filterLive"), count: counts.live },
    { id: "open_source", label: t(language, "projects.filterOpenSource"), count: counts.open_source },
  ];

  return (
    <main id="main-content" className="min-h-[100dvh] pt-24 sm:pt-28">
      <h1 className="sr-only">
        {t(language, "projects.heading")} {t(language, "projects.headingAccent")}
      </h1>

      <div className="mx-auto max-w-[1600px] px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {t(language, "projects.badge")}{" "}
              <span className="text-foreground/80">
                / {String(visibleProjects.length).padStart(2, "0")}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
              {filterButtons.map((btn) => {
                const active = filter === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => {
                      setFilter(btn.id);
                      stripRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                    }}
                    aria-pressed={active}
                    className={`tactile rounded-full px-2.5 py-1 lowercase ${
                      active
                        ? "bg-foreground text-background shadow-sm"
                        : "border border-foreground/12 text-muted hover:border-foreground/35 hover:text-foreground"
                    }`}
                  >
                    {btn.label} ({btn.count})
                  </button>
                );
              })}
            </div>
          </div>
          <p className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:flex">
            {t(language, "projects.scroll")} <span aria-hidden="true">→</span>
          </p>
        </div>
      </div>

      <section
        ref={stripRef}
        aria-label={t(language, "projects.badge")}
        className="no-scrollbar mt-8 flex flex-col gap-10 px-5 pb-12 sm:mt-10 sm:flex-row sm:gap-6 sm:overflow-x-auto sm:overscroll-x-contain sm:px-8 sm:pb-10"
      >
        {visibleProjects.map((project, index) => (
          <ProjectCard key={project.id} project={project} language={language} index={index} />
        ))}

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ "--stagger-index": visibleProjects.length } as CSSProperties}
          className="card-stagger tactile group relative flex aspect-[3/2] w-full shrink-0 flex-col justify-between overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] p-6 hover:-translate-y-0.5 hover:border-white/25 sm:aspect-auto sm:h-[min(48vh,25.5rem)] sm:w-[min(28vw,25rem)]"
        >
          <MeshStageBackdrop accent="#3B82F6" />
          <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
            <span>{t(language, "projects.allRepos")}</span>
            <span aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5">
              ↗
            </span>
          </div>
          <div className="relative">
            <p className="font-mono text-[clamp(24px,3.4vw,40px)] leading-none tracking-[-0.04em] text-white/85 transition-colors group-hover:text-white">
              D-MachadoDev
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              {t(language, "projects.allReposLede")}
            </p>
          </div>
        </a>
      </section>
    </main>
  );
}
