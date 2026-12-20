import { AboutFlowField } from "../components/AboutFlowField";
import { GitHubActivityCard } from "../components/GitHubActivityCard";
import { CV_URL } from "../data/links";
import { projects } from "../data/projects";
import { t, type Language } from "../i18n";
import { CONTACT_MAILTO } from "../lib/mailto";
import { Link } from "../router";

const sectionLayout =
  "grid gap-4 border-t border-border py-7 sm:gap-8 sm:py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)]";
const sectionHeading = "text-2xl font-medium tracking-tight sm:text-[2rem]";
const rowLayout = "grid grid-cols-1 gap-x-5 gap-y-1 py-4 md:grid-cols-[minmax(9rem,1fr)_minmax(0,2.4fr)] md:items-baseline";

export function AboutPage({
  language,
  onOpenContact,
}: {
  language: Language;
  onOpenContact?: () => void;
}) {
  const decisions = projects
    .filter((project) => project.aboutNote)
    .slice()
    .sort((a, b) => (a.aboutNote?.order ?? Number.POSITIVE_INFINITY) - (b.aboutNote?.order ?? Number.POSITIVE_INFINITY));

  return (
    <main id="main-content" className="mx-auto max-w-[72.75rem] px-5 pb-16 pt-24 sm:px-8 sm:pt-32">
      <header className="grid gap-4 pb-8 sm:pb-12 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] md:items-center md:gap-7">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
            {t(language, "hero.subtitle1")}
          </p>
          <h1 className="mt-3 font-sans text-[clamp(2.7rem,6vw,5.125rem)] font-medium leading-none tracking-[-0.055em]">
            David Machado
          </h1>
          <p className="mt-5 max-w-xl text-pretty leading-relaxed text-muted sm:text-lg">
            {t(language, "about.p1")}
          </p>
          <div className="mt-6">
            <a
              href={CV_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile inline-flex min-h-11 items-center gap-2 rounded-md bg-foreground px-4 font-mono text-xs text-background hover:opacity-90"
            >
              {t(language, "about.downloadCv")}
            </a>
          </div>
        </div>

        <div>
          <AboutFlowField />
          <p className="mt-2 font-mono text-xs text-muted">
            {t(language, "about.availabilityScope")}
          </p>
        </div>
      </header>

      <section className={sectionLayout} aria-labelledby="ai-method-heading">
        <h2 id="ai-method-heading" className={sectionHeading}>{t(language, "about.methodTitle")}</h2>
        <div>
          <p className="max-w-2xl text-pretty leading-relaxed text-muted sm:text-lg">
            {t(language, "about.methodBody")}
          </p>
        </div>
      </section>

      <section className={sectionLayout} aria-labelledby="decisions-heading">
        <h2 id="decisions-heading" className={sectionHeading}>{t(language, "about.notesTitle")}</h2>
          <ul className="divide-y divide-border md:-mt-4">
            {decisions.map((project) => {
              const note = project.aboutNote;
              if (!note) return null;
              const name = project.title.split(" — ")[0];
              return (
                <li key={project.id}>
                  <Link href={`/projects/${project.id}`} className={`group ${rowLayout}`}>
                    <span className="flex flex-wrap items-baseline gap-x-3 md:block">
                      <span className="font-medium underline-offset-4 group-hover:underline group-focus-visible:underline">{name}</span>
                      <span className="font-mono text-xs text-muted md:mt-1 md:block">{note.topic[language]}</span>
                    </span>
                    <span className="col-span-full text-sm leading-relaxed text-muted sm:text-base md:col-span-1">{note.text[language]}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <a href="#github-activity-heading" className={`group ${rowLayout}`}>
                <span className="flex flex-wrap items-baseline gap-x-3 md:block">
                  <span className="font-medium underline-offset-4 group-hover:underline group-focus-visible:underline">{t(language, "about.note4Name")}</span>
                  <span className="font-mono text-xs text-muted md:mt-1 md:block">{t(language, "about.note4Title")}</span>
                </span>
                <span className="col-span-full text-sm leading-relaxed text-muted sm:text-base md:col-span-1">{t(language, "about.note4Desc")}</span>
              </a>
            </li>
          </ul>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-6">
        <h2 className="max-w-2xl text-xl font-medium tracking-tight sm:text-2xl">
          {t(language, "about.contactTitle")}
        </h2>
        {onOpenContact ? (
          <button
            type="button"
            onClick={onOpenContact}
            className="tactile inline-flex min-h-11 items-center gap-2 rounded-md bg-foreground px-4 font-mono text-xs text-background hover:opacity-90"
          >
            {t(language, "nav.contact")}
          </button>
        ) : (
          <a href={CONTACT_MAILTO} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-foreground px-4 font-mono text-xs text-background hover:opacity-90">
            {t(language, "nav.contact")}
          </a>
        )}
      </section>

      <details className="mt-6 border-b border-border pb-3">
        <summary className="cursor-pointer py-3 font-mono text-sm text-foreground hover:text-accent">
          {t(language, "about.profileDetails")}
        </summary>
        <div className="flex flex-wrap items-start gap-5 py-4">
          <img src="/assets/david-machado.jpg" alt="David Machado" width={120} height={120} loading="lazy" decoding="async" className="aspect-square rounded-md object-cover" />
          <div>
            <p className="font-medium">{t(language, "about.educationValue")}</p>
            <p className="mt-1 text-sm text-muted">{t(language, "about.educationMeta")}</p>
            <Link href="/gallery" className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-accent">
              {t(language, "gallery.heading")}
            </Link>
          </div>
        </div>
      </details>

      <GitHubActivityCard language={language} />
    </main>
  );
}
