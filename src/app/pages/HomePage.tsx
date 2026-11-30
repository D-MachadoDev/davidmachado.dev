import { type CSSProperties, useEffect, useState } from "react";
import { BuiltWithLine } from "../components/BuiltWithLine";
import { CopyEmailButton } from "../components/CopyEmailButton";
import { MedellinClock } from "../components/MedellinClock";
import { OceanBackground } from "../components/OceanBackground";
import { PondBreakout } from "../components/PondBreakout";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects } from "../data/projects";
import { t, type Language } from "../i18n";
import { GMAIL_COMPOSE_URL } from "../lib/mailto";
import { playStardewNav, playStardewSelect } from "../lib/sound";
import { Link } from "../router";
import type { Theme } from "../theme";

const LIVE_PROJECTS = projects.filter((project) => Boolean(project.link));

export function HomePage({ language, theme }: { language: Language; theme: Theme }) {
  const subtitles = [
    t(language, "hero.subtitle1"),
    t(language, "hero.subtitle2"),
    t(language, "hero.subtitle3"),
    t(language, "hero.subtitle4"),
  ];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    const interval = window.setInterval(() => {
      if (!document.hidden) {
        setIndex((value) => (value + 1) % 4);
      }
    }, 4200);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <main id="main-content" className="relative min-h-[100dvh] overflow-hidden">
      <OceanBackground theme={theme} />

      <div className="pointer-events-none absolute inset-0 z-10 bg-background/45 sm:bg-transparent" />
      <div className="hero-shade pointer-events-none absolute inset-0 z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-background to-transparent" />

      <div className="relative z-20 mx-auto flex min-h-[100dvh] max-w-[1600px] flex-col px-5 pb-7 pt-24 sm:px-8">
        <div className="flex flex-1 flex-col justify-center">
          <div className="max-w-3xl">
            <p
              style={{ "--stagger-index": 0 } as CSSProperties}
              className="hero-stagger flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted"
            >
              <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
              {t(language, "hero.available")}
              <span className="hidden sm:inline">· {t(language, "contact.location")}</span>
            </p>

            <h1
              style={{ "--stagger-index": 1 } as CSSProperties}
              className="hero-blur-in mt-6 font-sans text-[clamp(56px,7.4vw,108px)] font-medium leading-[0.88] tracking-[-0.055em] text-foreground"
            >
              David
              <br />
              <span className="font-editorial text-[1.06em] font-normal tracking-[-0.02em]">
                Machado
              </span>
            </h1>

            <div style={{ "--stagger-index": 2 } as CSSProperties} className="hero-stagger mt-6 min-h-6">
              <p
                key={index}
                aria-hidden="true"
                className="hero-subtitle font-mono text-[11px] leading-5 uppercase tracking-[0.16em] text-accent sm:text-[12px]"
              >
                {subtitles[index]}
              </p>
            </div>
            <p className="sr-only">{subtitles.join(". ")}</p>

            <p
              style={{ "--stagger-index": 3 } as CSSProperties}
              className="hero-stagger mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-muted sm:text-base"
            >
              {t(language, "hero.descPre")}
              <span className="text-foreground">{t(language, "hero.descCloud")}</span>
              {t(language, "hero.descMiddle")}
              <span className="text-foreground">{t(language, "hero.descDistributed")}</span>
              {t(language, "hero.descAnd")}
              <span className="text-foreground">{t(language, "hero.descDX")}</span>
              {t(language, "hero.descPost")}
            </p>

            <p
              style={{ "--stagger-index": 4 } as CSSProperties}
              className="hero-stagger mt-6 max-w-xl border-l-2 border-accent/60 pl-3 font-mono text-[11px] leading-relaxed text-foreground/85"
            >
              {t(language, "hero.proofLine")}
            </p>

            <div
              style={{ "--stagger-index": 5 } as CSSProperties}
              className="hero-stagger mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[12px]"
            >
              <Link
                href="/projects"
                onClick={() => playStardewNav()}
                className="group tactile-lift nav-underline inline-flex items-center gap-2 border-b border-foreground/20 pb-0.5 text-foreground transition-colors hover:border-foreground"
              >
                {t(language, "hero.ctaWork")}
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </Link>
              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playStardewSelect()}
                className="group tactile-lift nav-underline inline-flex items-center gap-2 text-muted transition-colors hover:text-foreground"
              >
                {t(language, "hero.ctaContact")}
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </a>
            </div>

            {LIVE_PROJECTS.length > 0 && (
              <div
                style={{ "--stagger-index": 6 } as CSSProperties}
                className="hero-stagger mt-8 flex flex-wrap items-center gap-2"
              >
                <Link
                  href="/projects"
                  onClick={() => playStardewNav()}
                  className="tactile-lift glow-hover inline-flex items-center gap-2 rounded-full border border-foreground/12 bg-background/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-foreground/85 backdrop-blur-sm hover:border-emerald-400/50 hover:text-foreground"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
                  <span>
                    {LIVE_PROJECTS.length} {t(language, "hero.liveNow")}
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="fade-in pointer-events-auto absolute bottom-24 right-8 hidden xl:block">
          <PondBreakout language={language} theme={theme} />
        </div>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-t border-foreground/10 pt-5 font-mono text-[11px] text-muted">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              github <span aria-hidden="true">↗</span>
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              linkedin <span aria-hidden="true">↗</span>
            </a>
            <a
              href={GMAIL_COMPOSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              email <span aria-hidden="true">↗</span>
            </a>
            <CopyEmailButton language={language} />
            <a
              href={CV_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              cv <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <BuiltWithLine language={language} />
            <MedellinClock className="text-[10px] text-muted/80" />
          </div>
        </div>
      </div>
    </main>
  );
}
