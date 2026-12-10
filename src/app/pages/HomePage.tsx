import { type CSSProperties } from "react";
import { BuiltWithLine } from "../components/BuiltWithLine";
import { CopyEmailButton } from "../components/CopyEmailButton";
import { MedellinClock } from "../components/MedellinClock";
import { OceanBackground } from "../components/OceanBackground";
import { PondBreakout } from "../components/PondBreakout";
import { SpotifyWidget } from "../components/SpotifyWidget";
import { TechCarousel } from "../components/TechCarousel";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects } from "../data/projects";
import { t, type Language } from "../i18n";
import { trackEvent } from "../lib/analytics";
import { CONTACT_MAILTO, GMAIL_COMPOSE_URL } from "../lib/mailto";
import { prefetchProjectCovers } from "../lib/prefetch-images";
import { playStardewNav, playStardewSelect } from "../lib/sound";
import { Link } from "../router";
import type { Theme } from "../theme";

export function HomePage({ language, theme }: { language: Language; theme: Theme }) {
  return (
    <main id="main-content" className="relative min-h-[100dvh] overflow-hidden">
      <OceanBackground theme={theme} />

      <div className="pointer-events-none absolute inset-0 z-10 bg-background/45 sm:bg-transparent" />
      <div className="hero-shade pointer-events-none absolute inset-0 z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-background to-transparent" />

      <div className="relative z-20 mx-auto flex min-h-[100dvh] max-w-[1600px] flex-col px-5 pb-4 pt-20 sm:px-8 sm:pb-5 sm:pt-20">
        <div className="flex flex-1 flex-col justify-center gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p
              style={{ "--stagger-index": 0 } as CSSProperties}
              className="hero-stagger flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted"
            >
              <span className="inline-flex items-center gap-2">
                <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
                {t(language, "hero.available")}
              </span>
              <span className="whitespace-nowrap">· {t(language, "contact.location")}</span>
            </p>

            <h1
              style={{ "--stagger-index": 1 } as CSSProperties}
              className="hero-blur-in mt-3.5 font-sans text-[clamp(48px,6.8vw,96px)] font-medium leading-[0.88] tracking-[-0.055em] text-foreground sm:mt-4"
            >
              David
              <br />
              <span className="font-editorial text-[1.06em] font-normal tracking-[-0.02em]">
                Machado
              </span>
            </h1>

            <p
              style={{ "--stagger-index": 2 } as CSSProperties}
              className="hero-stagger mt-3.5 font-mono text-[11px] leading-5 uppercase tracking-[0.16em] text-accent sm:mt-4 sm:text-[12px]"
            >
              {t(language, "hero.subtitle1")}
            </p>

            <p
              style={{ "--stagger-index": 3 } as CSSProperties}
              className="hero-stagger mt-3.5 max-w-xl text-pretty text-[14.5px] leading-relaxed text-muted sm:mt-4 sm:text-base"
            >
              {t(language, "hero.descPre")}
              <span className="text-foreground">{t(language, "hero.descCloud")}</span>
              {t(language, "hero.descMiddle")}
              <span className="text-foreground">{t(language, "hero.descDistributed")}</span>
              {t(language, "hero.descAnd")}
              <span className="text-foreground">{t(language, "hero.descDX")}</span>
              {t(language, "hero.descPost")}
            </p>

            <div style={{ "--stagger-index": 4 } as CSSProperties} className="hero-stagger">
              <TechCarousel language={language} />
            </div>

            <div
              style={{ "--stagger-index": 5 } as CSSProperties}
              className="hero-stagger mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5 font-mono text-[12px] sm:mt-6"
            >
              <Link
                href="/projects/zentric"
                onMouseEnter={() => prefetchProjectCovers(projects)}
                onFocus={() => prefetchProjectCovers(projects)}
                onClick={() => playStardewNav()}
                className="group tactile inline-flex min-h-[44px] items-center gap-2 rounded-md bg-foreground px-4 py-2 text-background transition-opacity hover:opacity-90 sm:min-h-0"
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
                href={CV_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  playStardewSelect();
                  trackEvent("cv_download", { source: "hero" });
                }}
                className="group tactile inline-flex min-h-[44px] items-center gap-2 rounded-md border border-foreground/15 px-4 py-2 text-foreground transition-colors hover:border-foreground/40 sm:min-h-0"
              >
                {t(language, "about.downloadCv")}
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-y-0.5"
                >
                  ↓
                </span>
              </a>
              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playStardewSelect()}
                className="group tactile-lift nav-underline inline-flex min-h-[44px] items-center gap-2 py-1 text-muted transition-colors hover:text-foreground sm:min-h-0"
              >
                {t(language, "hero.ctaContact")}
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </a>
              <CopyEmailButton
                language={language}
                className="tactile inline-flex min-h-[44px] items-center gap-1 font-mono text-[12px] lowercase text-muted transition-colors hover:text-foreground sm:min-h-0"
              />
            </div>

          </div>

          <div className="flex w-full shrink-0 flex-col items-start gap-4 xl:w-auto xl:items-end">
            <div className="fade-in hidden xl:block">
              <PondBreakout language={language} theme={theme} />
            </div>

            <Link
              href="/projects/zentric"
              onClick={() => playStardewNav()}
              className="group tactile mt-2 block w-full max-w-[390px] shrink-0 rounded-xl border border-foreground/10 bg-card/75 p-3 backdrop-blur-md transition-colors hover:border-foreground/25 xl:mt-0"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{t(language, "projects.featuredLabel")}</p>
              <div className="mt-2 overflow-hidden rounded-lg border border-white/10 bg-[#0c1018]">
                <img src="/images/zentric/zentric-dark.webp" alt={t(language, "hero.featuredAlt")} loading="eager" decoding="async" className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]" />
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-editorial text-[22px] leading-none text-foreground">Zentric</p>
                  <p className="mt-1 text-[13px] leading-snug text-muted">{t(language, "hero.featuredLine")}</p>
                </div>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted group-hover:text-foreground">
                  {t(language, "projects.viewCase")} <span aria-hidden="true">↗</span>
                </span>
              </div>
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-foreground/10 pt-3.5 font-mono text-[11px] text-muted sm:mt-6 sm:pt-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[10.5px] sm:gap-x-5 sm:text-[11px]">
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
                href={CONTACT_MAILTO}
                onClick={() => trackEvent("email_open", { source: "pond_footer_mailto" })}
                className="transition-colors hover:text-foreground"
              >
                mailto <span aria-hidden="true">↗</span>
              </a>
            </div>
            <SpotifyWidget language={language} />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <BuiltWithLine language={language} />
            <MedellinClock language={language} className="text-[10px] text-muted/80" />
          </div>
        </div>
      </div>
    </main>
  );
}
