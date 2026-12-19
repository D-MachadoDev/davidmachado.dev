import { useEffect } from "react";
import { ProjectCover } from "../components/ProjectCover";
import { MeshStageBackdrop, ProjectPreview, ProjectThumbnailMosaic } from "../components/ProjectShowcase";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects, projectTerm, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { GMAIL_COMPOSE_URL } from "../lib/mailto";
import { prefetchProjectCovers, prefetchProjectGallery } from "../lib/prefetch-images";
import { playStardewNav, playStardewSelect } from "../lib/sound";
import { Link } from "../router";

function ProjectMedia({ project, language, eager }: { project: Project; language: Language; eager: boolean }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-foreground/10 bg-card">
      {project.showcase?.[0] ? (
        <ProjectThumbnailMosaic project={project} language={language} eager={eager} />
      ) : (
        <div className="relative h-full w-full overflow-hidden bg-[#07090e]">
          <MeshStageBackdrop accent={project.accent} />
          <ProjectCover project={project} className="relative h-full w-full opacity-95" />
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, language, index }: { project: Project; language: Language; index: number }) {
  const shortTitle = project.title.split(" — ")[0];
  const visibleTags = project.tags.slice(0, 4).join(" · ");

  return (
    <article
      onMouseEnter={() => prefetchProjectGallery(project)}
      onFocus={() => prefetchProjectGallery(project)}
      className="grid gap-6 border-t border-foreground/10 py-8 first:border-t-0 first:pt-2 sm:gap-8 sm:py-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-14 lg:py-14"
    >
      <div className="relative">
        <Link
          href={`/projects/${project.id}`}
          onClick={() => playStardewNav()}
          aria-label={`${t(language, "projects.viewCase")}: ${shortTitle}`}
          className="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
        >
          <ProjectMedia project={project} language={language} eager={index === 0} />
        </Link>
        {project.previewVideo && project.showcase?.[0] && (
          <ProjectPreview src={project.previewVideo} poster={project.showcase[0].src} title={shortTitle} language={language} />
        )}
      </div>

      <div className="flex min-w-0 flex-col items-start">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.13em] text-muted">
          <span>{projectTerm(project.role, language)}</span>
          <span aria-hidden="true" className="text-muted/40">·</span>
          <span>{project.year}</span>
          {project.inConstruction && project.timeline && <span className="text-accent">{project.timeline[language]}</span>}
        </div>

        <h2 className="mt-3 font-editorial text-[clamp(2rem,4vw,3.5rem)] leading-[0.96] tracking-tight text-foreground">
          <Link href={`/projects/${project.id}`} onClick={() => playStardewNav()} className="hover:text-accent">
            {shortTitle}
          </Link>
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">{project.summary[language]}</p>
        <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted">{visibleTags}</p>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-[11px] font-medium lowercase">
          <Link
            href={`/projects/${project.id}`}
            onClick={() => playStardewNav()}
            className="tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-background hover:-translate-y-0.5 hover:opacity-90 sm:min-h-0"
          >
            {t(language, "projects.viewCase")} <span aria-hidden="true">↗</span>
          </Link>
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer" onClick={() => playStardewSelect()} className="tactile inline-flex min-h-[44px] items-center gap-1.5 text-muted underline decoration-foreground/20 underline-offset-4 hover:text-foreground sm:min-h-0">
              {t(language, "projects.demo")} <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => playStardewSelect()} className="tactile inline-flex min-h-[44px] items-center gap-1.5 text-muted underline decoration-foreground/20 underline-offset-4 hover:text-foreground sm:min-h-0">
              {t(language, "projects.code")} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectsPage({ language }: { language: Language }) {
  useEffect(() => {
    prefetchProjectCovers(projects);
  }, []);

  return (
    <main id="main-content" className="min-h-[100dvh] pb-20 pt-24 sm:pt-28">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <header className="max-w-3xl border-b border-foreground/10 pb-8 sm:pb-10">
          <h1 className="text-balance font-sans text-[clamp(2.25rem,5vw,4.5rem)] font-medium leading-[0.96] tracking-[-0.04em] text-foreground">
            {t(language, "projects.heading")} <span className="font-editorial text-accent">{t(language, "projects.headingAccent")}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">{t(language, "projects.subtitle")}</p>
        </header>

        <section aria-label={t(language, "projects.badge")} className="mt-2">
          {projects.map((project, index) => <ProjectCard key={project.id} project={project} language={language} index={index} />)}
        </section>

        <footer className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-foreground/10 pt-8 font-mono text-[11px] lowercase text-muted">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">GitHub ↗</a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">LinkedIn ↗</a>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">CV ↓</a>
          <a href={GMAIL_COMPOSE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">email ↗</a>
        </footer>
      </div>
    </main>
  );
}
