import { useEffect } from "react";
import { ProjectPreview } from "../components/ProjectPreview";
import { ProjectCover } from "../components/ProjectCover";

import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects, projectTerm, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { CONTACT_MAILTO } from "../lib/mailto";
import { prefetchProjectCovers, prefetchProjectFocusCover } from "../lib/prefetch-images";
import { playStardewNav, playStardewSelect } from "../lib/sound";
import { Link } from "../router";

function ProjectCard({ project, language, index }: { project: Project; language: Language; index: number }) {
  const shortTitle = project.title.split(" — ")[0];
  const highlights = project.architectureHighlights[language];
  const decisionIndex = project.indexHighlight ?? 0;
  const decision = highlights[decisionIndex] ?? highlights[0];
  const poster = project.showcase?.[0];
  const previewPoster = project.previewPoster ?? poster?.src;

  return (
    <article
      id={`project-${project.id}`}
      onMouseEnter={() => prefetchProjectFocusCover(project)}
      onFocus={() => prefetchProjectFocusCover(project)}
      className="project-index-entry scroll-mt-24 grid gap-5 border-t border-border py-7 sm:gap-8 sm:py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center lg:gap-14"
    >
      <div className="flex min-w-0 flex-col items-start">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.13em] text-muted">
          <span>{projectTerm(project.role, language)}</span>
          <span>{project.year}</span>
          {project.inConstruction && project.timeline && <span className="text-accent">{project.timeline[language]}</span>}
        </div>

        <h2 className="mt-2 font-sans text-[clamp(1.75rem,4vw,3rem)] font-medium leading-tight tracking-[-0.045em] text-foreground">
          <Link href={`/projects/${project.id}`} onClick={() => playStardewNav()} className="project-index-title underline-offset-4 hover:underline focus-visible:underline">
            {shortTitle}
          </Link>
        </h2>
        <p className="mt-3 max-w-xl text-pretty leading-relaxed text-muted">{project.summary[language]}</p>
        <p className="mt-2 max-w-xl text-pretty text-sm leading-relaxed text-foreground">{decision}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
          <Link
            href={`/projects/${project.id}`}
            onClick={() => playStardewNav()}
            className="inline-flex min-h-9 items-center gap-2 font-medium text-foreground underline decoration-accent underline-offset-4 hover:text-accent"
          >
            {t(language, "projects.viewCase")}
          </Link>
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer" onClick={() => playStardewSelect()} className="tactile inline-flex min-h-9 items-center gap-1.5 text-muted underline decoration-foreground/20 underline-offset-4 hover:text-foreground">
              {t(language, "projects.demo")}
            </a>
          )}
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => playStardewSelect()} className="tactile inline-flex min-h-9 items-center gap-1.5 text-muted underline decoration-foreground/20 underline-offset-4 hover:text-foreground">
              {t(language, "projects.code")}
            </a>
          )}
        </div>

        <p className="mt-2 font-mono text-xs leading-relaxed text-muted">{project.tags.slice(0, 4).join(", ")}</p>
      </div>

      <div className="relative">
        {project.previewVideo && previewPoster ? (
          <ProjectPreview src={project.previewVideo} poster={previewPoster} title={shortTitle} language={language} eager={index === 0} caseHref={`/projects/${project.id}`} />
        ) : (
          <Link
            href={`/projects/${project.id}`}
            onClick={() => playStardewNav()}
            aria-label={`${t(language, "projects.viewCase")}: ${shortTitle}`}
            className="relative block aspect-[16/10] overflow-hidden border border-border bg-[#111317]"
          >
            {poster ? (
              <img src={poster.src} alt={poster.alt[language]} loading="lazy" decoding="async" className="size-full object-contain" />
            ) : (
              <ProjectCover project={project} className="relative h-full w-full" />
            )}
          </Link>
        )}
      </div>
    </article>
  );
}

export function ProjectsPage({ language }: { language: Language }) {
  useEffect(() => {
    prefetchProjectCovers(projects);
  }, []);

  return (
    <main id="main-content" className="min-h-[100dvh] pb-16 pt-24 sm:pt-32">
      <div className="mx-auto w-full max-w-[72.75rem] px-5 sm:px-8">
        <header className="max-w-3xl pb-8 sm:pb-10">
          <h1 className="text-balance font-sans text-[clamp(2.25rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.055em] text-foreground">
            {t(language, "projects.heading")}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">{t(language, "projects.subtitle")}</p>
        </header>

        <section aria-label={t(language, "projects.badge")}>
          {projects.map((project, index) => <ProjectCard key={project.id} project={project} language={language} index={index} />)}
        </section>

        <footer className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-8 font-mono text-xs text-muted">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">GitHub</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">LinkedIn</a>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">CV</a>
          <a href={CONTACT_MAILTO} className="hover:text-foreground">{t(language, "mobile.email")}</a>
        </footer>
      </div>
    </main>
  );
}
