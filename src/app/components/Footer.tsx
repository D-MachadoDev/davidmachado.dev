import { t, type Language } from "../i18n";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { GMAIL_COMPOSE_URL } from "../lib/mailto";
import { BuiltWithLine } from "./BuiltWithLine";
import { CopyEmailButton } from "./CopyEmailButton";
import { MedellinClock } from "./MedellinClock";
import { SpotifyWidget } from "./SpotifyWidget";

const linkClass =
  "tactile inline-flex min-h-[32px] items-center gap-1 py-1 font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground";

export function Footer({ language }: { language: Language }) {
  return (
    <footer className="border-t border-foreground/10">
      <div className="mx-auto grid max-w-[1600px] gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.6fr_1fr_1.2fr]">
        <div>
          <p className="font-sans text-sm tracking-tight">David Machado</p>
          <p className="mt-2 max-w-xs text-sm text-muted">{t(language, "contact.tagline")}</p>
          <SpotifyWidget language={language} className="mt-3 -ml-2" />
        </div>

        <nav aria-label={t(language, "a11y.footerNav")} className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <a
              href={GMAIL_COMPOSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              email <span aria-hidden="true">↗</span>
            </a>
            <CopyEmailButton language={language} className={linkClass} />
          </div>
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
        </nav>

        <div className="font-mono text-[11px] text-muted md:text-right">
          <MedellinClock prefix={t(language, "contact.location")} />
          <p className="mt-2">{t(language, "contact.copyright")}</p>
          <p className="mt-2">
            <BuiltWithLine language={language} />
          </p>
        </div>
      </div>
    </footer>
  );
}
