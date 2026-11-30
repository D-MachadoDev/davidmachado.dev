import { useMemo, useState } from "react";
import { ProjectCover } from "../components/ProjectCover";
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

function ProjectCard({ project, language }: { project: Project; language: Language }) {
  return (
    <article className="group flex w-full shrink-0 flex-col sm:w-[min(48vw,48rem)]">
      <Link href={`/projects/${project.id}`} className="block">
        <div className="relative aspect-[3/2] overflow-hidden rounded-lg border border-foreground/10 bg-card sm:h-[min(64vh,42rem)] sm:aspect-auto">
          {project.showcase?.[0] ? (
            <ProjectThumbnailMosaic project={project} language={language} />
          ) : (
            <ProjectCover
              project={project}
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-background/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="rounded-full border border-foreground/20 bg-background/85 px-4 py-2 font-mono text-[11px] lowercase text-foreground backdrop-blur-md">
              {t(language, "projects.viewCase")} <span aria-hidden="true">↗</span>
            </span>
          </div>
        </div>
      </Link>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
        <Link href={`/projects/${project.id}`} className="block min-w-0">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-sans text-[21px] font-medium tracking-tight text-foreground transition-colors group-hover:text-foreground/80">
              {project.title.split(" — ")[0]}
            </h2>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {project.category} · {project.year}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-muted">
            {project.summary[language]}
          </p>
        </Link>

        <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px]">
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-2 rounded-full bg-foreground px-3.5 py-1.5 lowercase text-background shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-90"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
              <span className="shrink-0 font-medium">{t(language, "projects.demo")}</span>
              <span className="hidden truncate text-[10px] opacity-65 md:inline">
                · {formatDemoHost(project.link)}
              </span>
              <span aria-hidden="true" className="shrink-0">
                ↗
              </span>
            </a>
          )}

          <Link
            href={`/projects/${project.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3.5 py-1.5 lowercase text-foreground transition-colors hover:border-foreground/45"
          >
            {t(language, "projects.viewCase")} <span aria-hidden="true">→</span>
          </Link>

          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 lowercase text-muted transition-colors hover:text-foreground"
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
                    onClick={() => setFilter(btn.id)}
                    aria-pressed={active}
                    className={`rounded-full px-2.5 py-1 lowercase transition-colors ${
                      active
                        ? "bg-foreground text-background"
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
        {visibleProjects.map((project) => (
          <ProjectCard key={project.id} project={project} language={language} />
        ))}

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex aspect-[3/2] w-full shrink-0 flex-col justify-between overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] p-6 sm:aspect-auto sm:h-[min(64vh,42rem)] sm:w-[min(40vw,34rem)]"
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
