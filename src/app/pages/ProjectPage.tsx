import { useEffect, useRef } from "react";
import { AccordionPeekShowcase } from "../components/AccordionPeekShowcase";
import { ProjectCover } from "../components/ProjectCover";
import { ProjectPreview } from "../components/ProjectPreview";
import { ProjectNextPreview } from "../components/ProjectNextPreview";
import { Reveal } from "../components/Reveal";
import { ProjectFeatureShowcases } from "../components/ProjectShowcase";
import { projects, projectTerm, type Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { trackEvent } from "../lib/analytics";
import { CONTACT_MAILTO } from "../lib/mailto";
import { prefetchProjectGallery } from "../lib/prefetch-images";
import { warmZentric } from "../lib/warm-zentric";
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
  const statusLabel = t(language, project.inConstruction
    ? "projects.statusBuilding"
    : statusLabels[project.status]);
  const status = project.license ? `${statusLabel}, ${project.license}` : statusLabel;
  const shortTitle = project.title.split(" — ")[0];
  const poster = project.showcase?.[0];
  const previewPoster = project.previewPoster ?? poster?.src;

  return (
    <main id="main-content" className="pb-20">
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[75] h-[2px] origin-left bg-accent/85"
        style={{ transform: "scaleX(0)" }}
      />
      <div className="mx-auto max-w-[1200px] px-5 pt-24 sm:px-8 sm:pt-32">
        <Link
          href={`/projects#project-${project.id}`}
          onClick={() => playStardewNav()}
          className={`${linkClass} tactile`}
        >
          {t(language, "projects.back")}
        </Link>

        <header className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          <div>
            <p className="font-mono text-xs text-muted">
              {projectTerm(project.category, language)}
              {project.inConstruction && project.timeline && <span className="ml-4">{project.timeline[language]}</span>}
            </p>
            <h1 className="mt-4 text-balance font-sans text-[clamp(36px,5vw,64px)] font-medium leading-[0.98] tracking-[-0.04em]">
              {shortTitle}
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
                    {t(language, "projects.openRepo")}
                  </a>
                )}
                {project.status === "private" && !project.github && (
                  <a
                    href={CONTACT_MAILTO}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tactile inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-foreground/15 px-4 py-2 font-mono text-[11px] lowercase text-foreground hover:-translate-y-0.5 hover:border-foreground/45 hover:bg-foreground/[0.04] sm:min-h-0"
                  >
                    {t(language, "projects.requestWalkthrough")}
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
              <dd className="mt-1 leading-relaxed text-foreground">{projectTerm(project.role, language)}</dd>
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

        <div className="project-detail-frame mt-8">
          {!project.walkthrough && project.previewVideo && previewPoster ? (
            <ProjectPreview src={project.previewVideo} poster={previewPoster} title={shortTitle} language={language} eager />
          ) : (
            <div data-project-frame className="relative aspect-[16/10] max-h-[68dvh] overflow-hidden border border-border bg-[#111317]">
              {poster ? (
                <img src={poster.src} alt={poster.alt[language]} decoding="async" className="size-full object-contain" />
              ) : (
                <ProjectCover project={project} className="relative h-full w-full" />
              )}
            </div>
          )}
        </div>

        <Reveal className="mt-14 border-t border-foreground/10 pt-12">
          <h2 className="font-sans text-xl font-medium text-foreground">
            {t(language, "projects.overview")}
          </h2>
          <p className="mt-4 max-w-3xl text-pretty text-base leading-relaxed text-muted">
            {project.description[language]}
          </p>
          {project.walkthrough && (
            <figure className="mt-8 mb-12">
              <video
                src={project.walkthrough.src}
                poster={project.walkthrough.poster}
                controls
                playsInline
                preload="none"
                aria-label={`${shortTitle}: ${project.walkthrough.caption[language]}`}
                aria-describedby={`${project.id}-walkthrough-caption`}
                className="aspect-video w-full rounded-xl bg-[#080a10]"
              >
                <track kind="captions" src={project.walkthrough.captions[language]} srcLang={language} label={language.toUpperCase()} />
                <a href={project.walkthrough.src}>{shortTitle} MP4</a>
              </video>
              <figcaption id={`${project.id}-walkthrough-caption`} className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
                {project.walkthrough.caption[language]}
              </figcaption>
              <a href={project.walkthrough.evidenceHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4">
                {project.walkthrough.evidenceLabel[language]}
              </a>
            </figure>
          )}
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <h2 className="font-sans text-xl font-medium text-foreground">
              {t(language, "projects.decisions")}
            </h2>
            <ul className="mt-4">
              {project.architectureHighlights[language].map((item) => (
                <li
                  key={item}
                  className="flex gap-4 border-b border-foreground/10 py-4 text-sm leading-relaxed text-muted"
                >
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside>
            <h2 className="font-sans text-xl font-medium text-foreground">
              {t(language, "projects.evidence")}
            </h2>
            <dl className="mt-4 border-y border-foreground/10">
              {project.evidence.map((item) => (
                <div
                  key={item.value}
                  className="flex items-baseline justify-between gap-4 border-b border-foreground/10 py-3 last:border-b-0"
                >
                  <dt className="text-xs leading-relaxed text-muted">{item.label[language]}</dt>
                  <dd className="font-mono text-lg text-foreground">{projectTerm(item.value, language)}</dd>
                </div>
              ))}
            </dl>

            <h2 className="mt-10 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {t(language, "projects.stack")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {project.tags.join(", ")}
            </p>


          </aside>
        </div>
        </Reveal>

        {project.showcase && project.showcase.length >= 2 && (
          <Reveal delayMs={40}>
            <section className="mt-16 border-t border-foreground/10 pt-12">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {t(language, "projects.liveViews")}
              </h2>
              <AccordionPeekShowcase project={project} language={language} />
            </section>
          </Reveal>
        )}

        {project.featureShowcases && project.featureShowcases.length > 0 && (
          <Reveal delayMs={60}>
          <section className="mt-16 border-t border-foreground/10 pt-12">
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
