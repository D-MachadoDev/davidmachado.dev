import { certifications } from "../data/certifications";
import { t, type Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";

export function GalleryPage({ language }: { language: Language }) {
  return (
    <main id="main-content" className="pb-16 pt-24 sm:pt-32">
      <div className="mx-auto max-w-[72.75rem] px-5 sm:px-8">
        <header className="max-w-3xl pb-8 sm:pb-10">
          <h1 className="text-balance font-sans text-[clamp(2.25rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.055em]">
            {t(language, "gallery.heading")}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted sm:text-lg">
            {t(language, "gallery.lede")}
          </p>
        </header>

        <div className="grid gap-3 border-y border-border py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] sm:gap-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.13em] text-accent">
            {t(language, "about.education")}
          </h2>
          <div>
            <p className="font-medium">{t(language, "about.educationValue")}</p>
            <p className="mt-1 text-sm text-muted">{t(language, "about.educationMeta")}</p>
          </div>
        </div>

        <section aria-labelledby="courses-heading" className="mt-8 sm:mt-10">
          <h2 id="courses-heading" className="mb-3 text-2xl font-medium tracking-tight sm:text-[2rem]">
            {t(language, "gallery.credentials")}
          </h2>
            <ul className="gallery-courses divide-y divide-border border-y border-border">
              {certifications.map((cert) => (
                <li
                  key={cert.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 py-5 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:gap-6"
                >
                  <span className="font-mono text-sm font-medium tracking-wide text-accent sm:text-base">
                    {cert.short}
                  </span>
                  <div className="col-span-full col-start-1 row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                    <h3 className="text-pretty font-sans text-lg font-medium leading-snug tracking-tight sm:text-xl">
                      {cert.title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-muted">{cert.issuer}</p>
                  </div>
                  <div className="col-start-2 row-start-1 flex flex-wrap items-center justify-end gap-x-2 gap-y-1 sm:col-start-3">
                    <span className="font-mono text-xs text-foreground">
                      {t(
                        language,
                        cert.status === "issued"
                          ? "gallery.statusIssued"
                          : "gallery.statusInProgress",
                      )}
                    </span>
                    <span className="font-mono text-xs text-muted">{cert.year}</span>
                    {cert.status === "issued" && cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playStardewSelect()}
                        className="inline-flex min-h-[44px] items-center font-sans text-sm text-muted underline decoration-foreground/20 underline-offset-4 transition-colors hover:text-foreground"
                      >
                        {t(language, "gallery.credential")}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
        </section>
      </div>
    </main>
  );
}
