import { useState } from "react";
import { Reveal } from "../components/Reveal";
import { MediaLightbox } from "../components/MediaLightbox";
import { certifications } from "../data/certifications";
import { projects, type ProjectShowcaseView } from "../data/projects";
import { t, type Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";

export function GalleryPage({ language }: { language: Language }) {
  interface GalleryItem {
    projectId: string;
    projectTitle: string;
    view: ProjectShowcaseView;
  }

  const allViews: GalleryItem[] = [];
  projects.forEach((project) => {
    if (project.showcase) {
      project.showcase.forEach((view) => {
        allViews.push({ projectId: project.id, projectTitle: project.title, view });
      });
    }
  });

  const projectNames = Array.from(new Set(allViews.map((item) => item.projectTitle)));

  const [filterProjectId, setFilterProjectId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxViews, setLightboxViews] = useState<ProjectShowcaseView[]>([]);

  const filteredViews = filterProjectId
    ? allViews.filter((item) => item.projectId === filterProjectId)
    : allViews;

  const openLightbox = (index: number) => {
    setLightboxViews(filteredViews.map((item) => item.view));
    setLightboxIndex(index);
  };

  return (
    <main id="main-content" className="pb-20 pt-24 sm:pt-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          {t(language, "gallery.badge")}
        </p>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="max-w-2xl">
            <h1 className="text-balance font-sans text-[clamp(36px,5vw,60px)] font-medium leading-[0.98] tracking-[-0.04em]">
              {t(language, "gallery.heading")}
            </h1>
            <p className="mt-5 text-pretty text-base leading-relaxed text-muted">
              {t(language, "gallery.lede")}
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted lg:shrink-0 lg:pb-1">
            {String(certifications.length).padStart(2, "0")} /{" "}
            {t(language, "gallery.credentials")}
          </p>
        </div>

        <div className="mt-12 border-t border-foreground/10">
          {certifications.map((cert, index) => (
            <Reveal key={cert.id} delayMs={index * 55}>
              <article className="border-b border-foreground/10 py-6 transition-colors duration-200 hover:bg-foreground/[0.015] sm:grid sm:grid-cols-[auto_4.5rem_1fr_auto] sm:items-center sm:gap-8 sm:py-7">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
                  <span className="font-mono text-[10px] text-muted/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="shrink-0 whitespace-nowrap sm:w-16 font-mono text-lg tracking-tight sm:text-2xl"
                    style={{ color: cert.accent }}
                  >
                    {cert.short}
                  </span>
                  <div className="mt-2 sm:mt-0 flex flex-col items-end gap-1 sm:items-end sm:gap-2">
                    <span className="border border-foreground/10 px-2 py-1 font-mono text-[10px] lowercase text-muted">
                      {t(
                        language,
                        cert.status === "issued"
                          ? "gallery.statusIssued"
                          : "gallery.statusInProgress",
                      )}
                    </span>
                    <span className="font-mono text-[10px] text-muted/80">{cert.year}</span>
                  </div>
                </div>
                <div className="mt-3 sm:mt-0 min-w-0">
                  <h2 className="text-pretty font-sans text-lg font-medium leading-snug tracking-tight sm:text-xl">
                    {cert.title}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-muted">{cert.issuer}</p>
                </div>
                {cert.status === "issued" && cert.credentialUrl && (
                  <div className="mt-2 sm:mt-0 flex flex-col items-end sm:flex-row sm:items-center gap-2">
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playStardewSelect()}
                      className="font-mono text-[10px] lowercase text-muted underline decoration-foreground/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      {t(language, "gallery.credential")} <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 max-w-xl font-mono text-[11px] leading-relaxed text-muted/80">
          {t(language, "gallery.note")}
        </p>

        <section className="mt-16 border-t border-foreground/10 pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                {t(language, "gallery.visualTitle")}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFilterProjectId(null)}
                className={`tactile px-2.5 py-1 font-mono text-[11px] border rounded-md transition-colors ${filterProjectId === null ? "border-accent text-foreground" : "border-foreground/15 text-muted hover:border-foreground/30"}`}
              >
                {t(language, "gallery.filterAll")}
              </button>
              {projectNames.map((name) => {
                const item = allViews.find((i) => i.projectTitle === name);
                if (!item) return null;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setFilterProjectId(item.projectId)}
                    className={`tactile px-2.5 py-1 font-mono text-[11px] border rounded-md transition-colors ${filterProjectId === item.projectId ? "border-accent text-foreground" : "border-foreground/15 text-muted hover:border-foreground/30"}`}
                  >
                    {name.split(" — ")[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredViews.map((item, index) => (
              <button
                type="button"
                key={`${item.projectId}-${item.view.src}-${index}`}
                onClick={() => openLightbox(index)}
                className="group cursor-pointer border border-transparent hover:border-accent/30 rounded-lg p-2 transition-colors"
              >
                <img
                  src={item.view.src}
                  alt={item.view.alt[language]}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-top rounded-lg border border-foreground/10 bg-[#0c1018] group-hover:border-accent/40 transition-colors"
                />
                <p className="mt-2 font-mono text-[11px] text-foreground/90">
                  {item.projectTitle.split(" — ")[0]}
                </p>
                <p className="mt-1 line-clamp-2 text-[10px] text-muted">
                  {item.view.caption[language]}
                </p>
              </button>
            ))}
          </div>

          <MediaLightbox
            views={lightboxViews}
            index={lightboxIndex}
            language={language}
            fallbackAppId="gallery"
            onClose={() => setLightboxIndex(null)}
            onSelectIndex={setLightboxIndex}
          />
        </section>
      </div>
    </main>
  );
}
