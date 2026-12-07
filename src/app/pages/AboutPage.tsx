import { CopyEmailButton } from "../components/CopyEmailButton";
import { CountUp } from "../components/CountUp";
import { GitHubActivityCard } from "../components/GitHubActivityCard";
import { Reveal } from "../components/Reveal";
import { TechBadgeIcon, resolveTechSpecs } from "../components/TechIcons";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects } from "../data/projects";
import { t, type Language, type TranslationKey } from "../i18n";
import { CONTACT_EMAIL, GMAIL_COMPOSE_URL } from "../lib/mailto";
import { playStardewNav } from "../lib/sound";
import { Link } from "../router";

const COMPETENCIES: { labelKey: TranslationKey; items: string[] }[] = [
  {
    labelKey: "about.skillLang",
    items: ["C#", ".NET 10", "TypeScript", "React", "SQL"],
  },
  {
    labelKey: "about.skillData",
    items: ["PostgreSQL", "SQL Server", "SQLite", "EF Core", "Migrations"],
  },
  {
    labelKey: "about.skillArch",
    items: ["Hexagonal Architecture", "DDD", "CQRS", "REST APIs", "SOLID"],
  },
  {
    labelKey: "about.skillCloud",
    items: ["Docker", "Docker Compose", "Linux", "GitHub Actions"],
  },
  {
    labelKey: "about.skillDevops",
    items: ["Git", "GitHub", "Postman", "Swagger / OpenAPI"],
  },
  {
    labelKey: "about.skillMethods",
    items: ["xUnit", "Vitest", "Code Review", "Technical Docs"],
  },
  {
    labelKey: "about.skillAI",
    items: [
      "LLM APIs",
      "Prompt Engineering",
      "Multi-agent Workflows",
      "Claude Code",
      "Codex",
      "OpenCode",
    ],
  },
];

const WORK_ITEMS: { titleKey: TranslationKey; descKey: TranslationKey }[] = [
  { titleKey: "about.work1Title", descKey: "about.work1Desc" },
  { titleKey: "about.work2Title", descKey: "about.work2Desc" },
  { titleKey: "about.work3Title", descKey: "about.work3Desc" },
  { titleKey: "about.work4Title", descKey: "about.work4Desc" },
];

const ARCHITECTURE_NOTES: {
  href: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
}[] = [
  { href: "/projects/zentric", titleKey: "about.note1Title", descKey: "about.note1Desc" },
  { href: "/projects/faroo", titleKey: "about.note2Title", descKey: "about.note2Desc" },
  { href: "/projects/negozio", titleKey: "about.note3Title", descKey: "about.note3Desc" },
];

const linkClass =
  "font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground";

function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="font-mono text-3xl tabular-nums text-foreground sm:text-4xl">
        <CountUp value={value} />
      </p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
    </div>
  );
}

export function AboutPage({ language }: { language: Language }) {
  const openSourceCount = projects.filter((project) => project.status === "open_source").length;
  const [leadStat, ...secondaryStats] = [
    { label: t(language, "about.statProjects"), value: projects.length },
    { label: t(language, "about.statTests"), value: 592 },
    { label: t(language, "about.statRepos"), value: 10 },
    { label: t(language, "about.statOpenSource"), value: openSourceCount },
  ] as const;

  return (
    <main id="main-content" className="pb-20 pt-24 sm:pt-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          {t(language, "about.badge")}
        </p>

        <h1 className="mt-4 max-w-4xl text-balance font-sans text-[clamp(38px,6vw,72px)] font-medium leading-[1.08] tracking-[-0.045em] sm:leading-[0.98]">
          {`${t(language, "about.heading")} `}
          <span className="font-editorial text-[1.06em] text-accent">
            {t(language, "about.headingAccent")}
          </span>
        </h1>

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div>
            <div className="overflow-hidden rounded-lg border border-foreground/10 max-w-[280px]">
              <img
                src="/assets/david-machado.jpg"
                alt="David Machado"
                width={320}
                height={320}
                loading="lazy"
                className="aspect-square w-full object-cover grayscale transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02]"
              />
            </div>
            <p className="mt-4 font-mono text-[11px] text-muted">
              David Machado · {t(language, "contact.location")}
            </p>
            <a
              href={CV_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} mt-1 inline-flex min-h-[44px] items-center gap-1`}
            >
              {t(language, "about.downloadCv")} <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="max-w-2xl space-y-5 text-pretty text-base leading-relaxed text-muted sm:text-lg">
            <p>{t(language, "about.p1")}</p>
            <p>
              {t(language, "about.p2pre")}{" "}
              <span className="text-foreground">{t(language, "about.p2cloud")}</span>
              {", "}
              <span className="text-foreground">{t(language, "about.p2distributed")}</span>
              {t(language, "about.p2and")}{" "}
              <span className="text-foreground">{t(language, "about.p2dx")}</span>
              {t(language, "about.p2post")}
            </p>
            <p>{t(language, "about.p3")}</p>
          </div>
        </div>

        <Reveal className="mt-16">
          <div className="grid grid-cols-2 gap-6 border-y border-foreground/10 py-8 sm:grid-cols-4 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
            <StatItem label={leadStat.label} value={leadStat.value} />
            <div className="contents lg:grid lg:grid-cols-3 lg:gap-6">
              {secondaryStats.map((stat) => (
                <StatItem key={stat.label} label={stat.label} value={stat.value} />
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={40}>
          <div className="mt-10 grid gap-2 border-b border-foreground/10 pb-8 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {t(language, "about.education")}
          </p>
          <div>
            <p className="text-base text-foreground">{t(language, "about.educationValue")}</p>
            <p className="mt-1 font-mono text-[11px] text-muted">
              {t(language, "about.educationMeta")}
            </p>
          </div>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <section
            aria-labelledby="experience-heading"
            className="mt-10 border-b border-foreground/10 pb-8"
          >
          <div className="grid gap-2 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {t(language, "exp.badge")}
            </p>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="experience-heading"
                  className="text-base font-normal text-foreground"
                >
                  {t(language, "exp.workTitle")}
                </h2>
                <p className="font-mono text-[11px] text-muted">
                  {t(language, "exp.workPeriod")}
                </p>
              </div>
              <p className="mt-1 font-mono text-[11px] text-muted">
                {t(language, "exp.workOrg")}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                {t(language, "exp.workDesc")}
              </p>
            </div>
          </div>
          </section>
        </Reveal>

        <Reveal delayMs={70}>
          <GitHubActivityCard language={language} />
        </Reveal>

        <Reveal delayMs={60}>
          <section className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-editorial text-4xl tracking-tight sm:text-5xl">
                {t(language, "about.workTitle")}
              </h2>
              <p className="max-w-sm text-sm text-muted">{t(language, "about.workLede")}</p>
            </div>
            <div className="mt-8 grid gap-x-10 sm:grid-cols-2">
              {WORK_ITEMS.map((item, index) => (
                <div key={item.titleKey} className="border-t border-foreground/10 py-5">
                  <p className="font-mono text-[10px] text-muted/65">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 font-sans text-lg font-medium tracking-tight">
                    {t(language, item.titleKey)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {t(language, item.descKey)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal delayMs={80}>
          <section className="mt-16">
            <h2 className="font-editorial text-4xl tracking-tight sm:text-5xl">
              {t(language, "about.competencies")}
            </h2>
            <div className="mt-8 grid gap-x-10 sm:grid-cols-2">
              {COMPETENCIES.map((group) => {
                const iconSpecs = resolveTechSpecs(group.items);
                return (
                  <div key={group.labelKey} className="border-t border-foreground/10 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {t(language, group.labelKey)}
                      </p>
                      {iconSpecs.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          {iconSpecs.map((spec) => (
                            <TechBadgeIcon
                              key={spec.id}
                              id={spec.id}
                              label={spec.label}
                              className="h-3.5 w-3.5 opacity-80"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-foreground/80">{group.items.join(" · ")}</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-muted/85">
              {t(language, "about.philosophy")}: {t(language, "about.phil1Title")} ·{" "}
              {t(language, "about.phil2Title")} · {t(language, "about.phil3Title")}
            </p>
          </section>
        </Reveal>

        <Reveal delayMs={90}>
          <section aria-labelledby="architecture-notes-heading" className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  {t(language, "about.notesBadge")}
                </p>
                <h2
                  id="architecture-notes-heading"
                  className="mt-2 font-editorial text-4xl tracking-tight sm:text-5xl"
                >
                  {t(language, "about.notesTitle")}
                </h2>
              </div>
              <p className="max-w-sm text-sm text-muted">{t(language, "about.notesLede")}</p>
            </div>
            <div className="mt-8 grid gap-x-10 sm:grid-cols-3">
              {ARCHITECTURE_NOTES.map((note, index) => (
                <Link
                  key={note.href}
                  href={note.href}
                  onClick={() => playStardewNav()}
                  className="group tactile border-t border-foreground/10 py-5 transition-colors hover:border-foreground/35"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-muted/65">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </div>
                  <h3 className="mt-2 font-sans text-base font-medium leading-snug tracking-tight text-foreground transition-colors group-hover:text-accent">
                    {t(language, note.titleKey)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {t(language, note.descKey)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal delayMs={100}>
          <section className="mt-20 border-t border-foreground/10 pt-10">
          <h2 className="max-w-3xl text-balance font-sans text-[clamp(30px,4.4vw,52px)] font-medium leading-[1.02] tracking-[-0.04em]">
            {t(language, "about.contactTitle")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            {t(language, "contact.subtitle")}
          </p>
          <div className="mt-7 flex flex-wrap items-baseline gap-4">
            <a
              href={GMAIL_COMPOSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border-b border-foreground/20 pb-1 font-mono text-sm text-foreground transition-colors hover:border-foreground sm:text-base"
            >
              {CONTACT_EMAIL} <span aria-hidden="true">↗</span>
            </a>
            <CopyEmailButton
              language={language}
              className="rounded-full border border-foreground/15 px-3 py-1 font-mono text-[11px] lowercase text-muted transition-colors hover:border-foreground/40 hover:text-foreground"
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-6">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              github <span aria-hidden="true">↗</span>
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              linkedin <span aria-hidden="true">↗</span>
            </a>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              cv <span aria-hidden="true">↓</span>
            </a>
          </div>
          </section>
        </Reveal>
      </div>
    </main>
  );
}
