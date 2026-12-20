import { CopyEmailButton } from "../components/CopyEmailButton";
import { MedellinClock } from "../components/MedellinClock";
import { OceanBackground } from "../components/OceanBackground";
import { PondBreakout } from "../components/PondBreakout";
import { SpotifyWidget } from "../components/SpotifyWidget";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects } from "../data/projects";
import { t, type Language } from "../i18n";
import { trackEvent } from "../lib/analytics";
import { CONTACT_MAILTO } from "../lib/mailto";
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
        <div className="flex flex-1 flex-col justify-center">
          <div className="max-w-xl">
            <p
              className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted"
            >
              <span>{t(language, "hero.available")}</span>
              <span aria-hidden="true" className="text-muted/40">/</span>
              <span className="whitespace-nowrap">{t(language, "contact.location")}</span>
            </p>

            <h1
              className="mt-3.5 font-sans text-[clamp(3rem,7vw,6rem)] font-medium leading-[0.92] tracking-[-0.055em] text-foreground sm:mt-4"
            >
              David
              <br />
              Machado
            </h1>

            <p
              className="mt-3.5 font-mono text-[11px] leading-5 uppercase tracking-[0.16em] text-accent sm:mt-4 sm:text-[12px]"
            >
              {t(language, "hero.subtitle1")}
            </p>

            <p
              className="mt-3.5 max-w-xl text-pretty text-base leading-relaxed text-muted sm:mt-5 sm:text-lg"
            >
              {t(language, "hero.description")}
            </p>

            <div
              className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5 font-mono text-[12px] sm:mt-6"
            >
              <Link
                href="/projects"
                onMouseEnter={() => prefetchProjectCovers(projects)}
                onFocus={() => prefetchProjectCovers(projects)}
                onClick={() => playStardewNav()}
                className="group tactile inline-flex min-h-[44px] items-center gap-2 rounded-md bg-foreground px-4 py-2 text-background transition-opacity hover:opacity-90 sm:min-h-0"
              >
                {t(language, "hero.ctaWork")}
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
              </a>
              <a
                href={CONTACT_MAILTO}
                onClick={() => playStardewSelect()}
                className="group tactile-lift nav-underline inline-flex min-h-[44px] items-center gap-2 py-1 text-muted transition-colors hover:text-foreground sm:min-h-0"
              >
                {t(language, "hero.ctaContact")}
              </a>
              <CopyEmailButton
                language={language}
                className="tactile inline-flex min-h-[44px] items-center gap-1 font-mono text-[12px] lowercase text-muted transition-colors hover:text-foreground sm:min-h-0"
              />
            </div>
          </div>
        </div>

        <details className="absolute bottom-24 right-8 hidden text-right xl:block">
          <summary className="ml-auto w-fit cursor-pointer py-2 font-mono text-xs text-muted hover:text-foreground">
            {t(language, "game.optional")}
          </summary>
          <PondBreakout language={language} theme={theme} />
        </details>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-foreground/10 pt-3.5 font-mono text-[11px] text-muted sm:mt-6 sm:pt-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[10.5px] sm:gap-x-5 sm:text-[11px]">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                github
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                linkedin
              </a>
              <a
                href={CONTACT_MAILTO}
                onClick={() => trackEvent("email_open", { source: "pond_footer_mailto" })}
                className="transition-colors hover:text-foreground"
              >
                {t(language, "mobile.email")}
              </a>
            </div>
            <SpotifyWidget language={language} />
          </div>
          <MedellinClock language={language} className="text-[10px] text-muted" />
        </div>
      </div>
    </main>
  );
}
