import { Reveal } from "../components/Reveal";
import { certifications } from "../data/certifications";
import { t, type Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";

export function GalleryPage({ language }: { language: Language }) {
  return (
    <main id="main-content" className="pb-20 pt-20 sm:pt-24">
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

        <div className="mt-7 border-t border-foreground/10">
          {certifications.map((cert, index) => (
            <Reveal key={cert.id} delayMs={index * 55}>
              <article className="flex flex-col gap-3 border-b border-foreground/10 py-4 transition-colors duration-200 hover:bg-foreground/[0.015] sm:grid sm:grid-cols-[2rem_6.5rem_1fr_auto] sm:items-center sm:gap-6 sm:py-4">
                <div className="flex items-center gap-3 sm:contents">
                  <span className="font-mono text-[10px] text-muted/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="shrink-0 whitespace-nowrap font-mono text-lg tracking-tight sm:text-2xl"
                    style={{ color: cert.accent }}
                  >
                    {cert.short}
                  </span>
                </div>
                <div className="min-w-0">
                  <h2 className="text-pretty font-sans text-lg font-medium leading-snug tracking-tight sm:text-xl">
                    {cert.title}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-muted">{cert.issuer}</p>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                  <span className="border border-foreground/10 px-2 py-1 font-mono text-[10px] lowercase text-muted">
                    {t(
                      language,
                      cert.status === "issued"
                        ? "gallery.statusIssued"
                        : "gallery.statusInProgress",
                    )}
                  </span>
                  <span className="font-mono text-[10px] text-muted/80">{cert.year}</span>
                  {cert.status === "issued" && cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playStardewSelect()}
                      className="font-mono text-[10px] lowercase text-muted underline decoration-foreground/20 underline-offset-4 transition-colors hover:text-foreground"
                    >
                      {t(language, "gallery.credential")} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-4 max-w-xl font-mono text-[11px] leading-relaxed text-muted/80">
          {t(language, "gallery.note")}
        </p>
      </div>
    </main>
  );
}
