import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { projects } from "../data/projects";
import { languageOrder, t, type Language, type TranslationKey } from "../i18n";
import { GMAIL_COMPOSE_URL } from "../lib/mailto";
import { prefetchProjectCovers } from "../lib/prefetch-images";
import { playStardewNav, playStardewSelect, playUiClick, toggleSoundMuted, useSoundMuted } from "../lib/sound";
import { Link, useRouter, type Route } from "../router";
import type { ThemePreference } from "../theme";
import { ThemeToggle } from "./ThemeToggle";

function SoundToggle({
  language,
  className,
}: {
  language: Language;
  className?: string;
}) {
  const muted = useSoundMuted();
  const label = t(language, muted ? "nav.soundOff" : "nav.soundOn");

  return (
    <button
      type="button"
      onClick={() => {
        const nextMuted = toggleSoundMuted();
        if (!nextMuted) playUiClick();
      }}
      aria-pressed={!muted}
      aria-label={t(language, "nav.soundLabel")}
      title={label}
      className={`tactile relative inline-flex items-center justify-center rounded-full border border-foreground/12 p-1.5 text-muted transition-colors hover:border-foreground/35 hover:text-foreground after:absolute after:-inset-2 after:content-[''] ${className ?? ""}`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
        <path
          d="M2.5 6.2H5L8.2 3.4V12.6L5 9.8H2.5V6.2Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        {muted ? (
          <path
            d="M11 6L14 10M14 6L11 10"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        ) : (
          <>
            <path
              d="M10.7 5.7C11.5 6.5 11.5 9.5 10.7 10.3"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
            <path
              d="M12.7 4.1C14.1 5.9 14.1 10.1 12.7 11.9"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </button>
  );
}

interface NavItem {
  href: string;
  key: TranslationKey;
  glyph: string;
  match: Route["name"][];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", key: "nav.pond", glyph: "~", match: ["home"] },
  { href: "/projects", key: "nav.projects", glyph: "#", match: ["projects", "project"] },
  { href: "/gallery", key: "nav.gallery", glyph: "*", match: ["gallery"] },
  { href: "/about", key: "nav.about", glyph: "?", match: ["about"] },
];

function isActive(route: Route, item: NavItem): boolean {
  return item.match.includes(route.name);
}

function LanguagePicker({
  language,
  onChange,
  className,
  inDrawer = false,
}: {
  language: Language;
  onChange: (language: Language) => void;
  className?: string;
  inDrawer?: boolean;
}) {
  return (
    <fieldset
      className={`m-0 min-w-0 border-0 p-0 ${className ?? ""}`}
      aria-label={t(language, "nav.language")}
    >
      {languageOrder.map((code, index) => (
        <span key={code} className="inline-flex items-center">
          {index > 0 && <span className="mx-1.5 text-muted/40">/</span>}
          <button
            type="button"
            onClick={() => {
              playStardewSelect();
              onChange(code);
            }}
            aria-pressed={code === language}
            className={`tactile font-mono text-[11px] lowercase transition-colors ${
              inDrawer
                ? "inline-flex min-h-[44px] items-center px-1.5"
                : "relative after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-['']"
            } ${
              code === language ? "text-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            {code}
          </button>
        </span>
      ))}
    </fieldset>
  );
}

export function Navbar({
  language,
  onLanguageChange,
  themePreference,
  onThemeChange,
  onOpenCommandPalette,
}: {
  language: Language;
  onLanguageChange: (language: Language) => void;
  themePreference: ThemePreference;
  onThemeChange: (preference: ThemePreference) => void;
  onOpenCommandPalette?: () => void;
}) {
  const { route } = useRouter();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const onViewportChange = () => {
      if (desktopQuery.matches) setOpen(false);
    };
    desktopQuery.addEventListener("change", onViewportChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktopQuery.removeEventListener("change", onViewportChange);
    };
  }, [open, close]);

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-50 border-b border-foreground/[0.06] bg-background/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="font-sans text-[15px] tracking-tight text-foreground transition-opacity hover:opacity-70"
        >
          David Machado
        </Link>

        <nav
          aria-label={t(language, "a11y.primaryNav")}
          className="hidden items-center gap-4 lg:flex xl:gap-6 2xl:absolute 2xl:inset-x-0 2xl:mx-auto 2xl:w-fit transition-none"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(route, item);
            const prefetchProjects =
              item.href === "/projects" ? () => prefetchProjectCovers(projects) : undefined;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => playStardewNav()}
                onMouseEnter={prefetchProjects}
                onFocus={prefetchProjects}
                aria-current={active ? "page" : undefined}
                className={`group nav-underline inline-flex items-baseline gap-1.5 font-mono text-[12px] lowercase transition-colors ${
                  active ? "text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`text-[9px] transition-opacity ${
                    active ? "text-accent opacity-100" : "opacity-0 group-hover:opacity-40"
                  }`}
                >
                  {item.glyph}
                </span>
                {t(language, item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="relative flex items-center gap-2.5 sm:gap-4">
          <LanguagePicker
            language={language}
            onChange={onLanguageChange}
            className="hidden items-center lg:flex"
          />
          <span aria-hidden="true" className="hidden h-3 w-px bg-foreground/15 lg:block" />
          <ThemeToggle
            language={language}
            preference={themePreference}
            onChange={onThemeChange}
            className="hidden items-center lg:flex"
          />
          <span aria-hidden="true" className="hidden h-3 w-px bg-foreground/15 lg:block" />
          <span className="hidden lg:inline-flex">
            <SoundToggle language={language} />
          </span>
          <button
            type="button"
            onClick={() => {
              playUiClick();
              const nextLang =
                languageOrder[(languageOrder.indexOf(language) + 1) % languageOrder.length];
              onLanguageChange(nextLang);
            }}
            aria-label={t(language, "nav.language")}
            className="tactile relative inline-flex items-center rounded-full border border-foreground/12 px-2 py-0.5 font-mono text-[10px] lowercase text-muted hover:border-foreground/35 hover:text-foreground after:absolute after:-inset-2 after:content-[''] sm:hidden"
          >
            {language}
          </button>
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={() => {
                playUiClick();
                onOpenCommandPalette();
              }}
              title="Command palette (Ctrl+K)"
            className="tactile relative hidden items-center gap-1 rounded-full border border-foreground/12 px-2 py-0.5 font-mono text-[10px] text-muted transition-colors hover:border-foreground/35 hover:text-foreground after:absolute after:-inset-2 after:content-[''] lg:inline-flex"
            >
              <span>⌘K</span>
            </button>
          )}
          <a
            href={GMAIL_COMPOSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-underline hidden font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground lg:inline-flex lg:items-center lg:gap-1"
          >
            {t(language, "nav.sayHi")} <span aria-hidden="true">↗</span>
          </a>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => {
              playUiClick();
              setOpen((value) => !value);
            }}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="tactile -mr-2 inline-flex min-h-[44px] items-center px-2 py-2 font-mono text-[11px] lowercase text-muted/90 transition-colors hover:text-foreground lg:hidden"
          >
            {open ? t(language, "nav.closeMenu") : t(language, "nav.openMenu")}
          </button>
        </div>
      </div>
    </header>

      {open && (
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label={t(language, "a11y.mobileMenu")}
          className="cmd-backdrop-enter fixed inset-0 z-[70] bg-background lg:hidden"
        >
          <div ref={panelRef} className="flex h-dvh flex-col px-5 pb-8 pt-4">
            <div className="flex h-10 items-center justify-between border-b border-foreground/[0.06] pb-2">
              <span className="font-sans text-[15px] tracking-tight text-foreground">
                David Machado
              </span>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  close();
                }}
                className="tactile -mr-2 inline-flex min-h-[44px] items-center px-2 py-2 font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground"
              >
                {t(language, "nav.closeMenu")} <span aria-hidden="true">×</span>
              </button>
            </div>

            <nav aria-label={t(language, "a11y.mobileNav")} className="mt-10 flex flex-col gap-5">
              {NAV_ITEMS.map((item, index) => {
                const active = isActive(route, item);
                const prefetchProjects =
                  item.href === "/projects" ? () => prefetchProjectCovers(projects) : undefined;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      playUiClick();
                      close();
                    }}
                    onMouseEnter={prefetchProjects}
                    onFocus={prefetchProjects}
                    style={{ "--stagger-index": index } as CSSProperties}
                    aria-current={active ? "page" : undefined}
                    className={`tactile drawer-stagger flex min-h-[48px] items-baseline gap-4 font-sans text-3xl lowercase tracking-tight transition-colors ${
                  active ? "text-foreground" : "text-muted/85 hover:text-foreground"
                    }`}
                  >
                    <span className="font-mono text-[10px] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {t(language, item.key)}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto flex flex-col gap-5 border-t border-foreground/10 pt-5">
              <div className="flex items-center justify-between gap-4">
                <ThemeToggle
                  language={language}
                  preference={themePreference}
                  onChange={onThemeChange}
                  className="flex items-center"
                  inDrawer
                />
                <div className="flex items-center gap-2">
                  <SoundToggle language={language} className="min-h-[44px] min-w-[44px]" />
                  {onOpenCommandPalette && (
                    <button
                      type="button"
                      onClick={() => {
                        playUiClick();
                        close();
                        onOpenCommandPalette();
                      }}
                      className="tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-foreground/15 px-3.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-foreground/40 hover:text-foreground"
                    >
                      <span>⌘K</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-6">
                <LanguagePicker
                  language={language}
                  onChange={onLanguageChange}
                  className="flex items-center"
                  inDrawer
                />
                <a
                  href={GMAIL_COMPOSE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile inline-flex min-h-[44px] items-center font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground"
                >
                  {t(language, "nav.sayHi")} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
