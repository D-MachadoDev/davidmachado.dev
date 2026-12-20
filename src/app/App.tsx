import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { ContactDialog } from "./components/ContactDialog";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { projects } from "./data/projects";
import { detectLanguage, persistLanguage, readStoredLanguage, t, type Language } from "./i18n";
import { applyPlanetTheme } from "./lib/planet-theme";
import { AboutPage } from "./pages/AboutPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectPage } from "./pages/ProjectPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import {
  extractPathLanguage,
  RouterProvider,
  routeKey,
  stripLanguagePrefix,
  useRouter,
} from "./router";
import { updateDocumentSeo } from "./seo";
import {
	applyTheme,
	getSystemTheme,
	persistTheme,
	readStoredTheme,
	resolveTheme,
	type Theme,
	type ThemePreference,
} from "./theme";

const CommandPalette = lazy(() =>
  import("./components/CommandPalette").then((module) => ({ default: module.CommandPalette })),
);
function suppressTransitions(update: () => void) {
  if (typeof document === "undefined") {
    update();
    return;
  }
  const style = document.createElement("style");
  style.textContent =
    "*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; }";
  document.head.appendChild(style);
  flushSync(update);
  void document.documentElement.offsetHeight;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      style.remove();
    });
  });
}

function Site({
  language,
  onLanguageChange,
  theme,
  themePreference,
  onThemeChange,
}: {
  language: Language;
  onLanguageChange: (language: Language) => void;
  theme: Theme;
  themePreference: ThemePreference;
  onThemeChange: (preference: ThemePreference) => void;
}) {
  const { route, path, pathLanguage, replacePath } = useRouter();
  const [commandOpen, setCommandOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const currentKey = routeKey(route);
  const project =
    route.name === "project" ? projects.find((entry) => entry.id === route.id) : undefined;

  const handleLanguageChange = useCallback(
    (nextLanguage: Language) => {
      persistLanguage(nextLanguage);
      onLanguageChange(nextLanguage);
      if (pathLanguage === "es" && nextLanguage !== "es") {
        replacePath(stripLanguagePrefix(path));
      }
    },
    [onLanguageChange, path, pathLanguage, replacePath],
  );

  useEffect(() => {
    document.documentElement.lang = language;
    updateDocumentSeo(route, language, { pathLanguage });
  }, [language, pathLanguage, route]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const page = (() => {
    switch (route.name) {
      case "home":
        return <HomePage language={language} theme={theme} />;
      case "projects":
        return <ProjectsPage language={language} />;
      case "project":
        return project ? (
          <ProjectPage project={project} language={language} />
        ) : (
          <NotFoundPage language={language} />
        );
      case "gallery":
        return <GalleryPage language={language} />;
      case "about":
        return <AboutPage language={language} onOpenContact={() => setContactOpen(true)} />;
      default:
        return <NotFoundPage language={language} />;
    }
  })();

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-white focus:font-semibold focus:text-black focus:outline-none"
      >
        {t(language, "a11y.skipToContent")}
      </a>

      <Navbar
        language={language}
        onLanguageChange={handleLanguageChange}
        theme={theme}
        themePreference={themePreference}
        onThemeChange={onThemeChange}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenContact={() => setContactOpen(true)}
      />

      <div
        key={currentKey}
        className="flex-1"
      >
        {page}
      </div>

      {route.name !== "home" && route.name !== "projects" && <Footer language={language} />}

      <ContactDialog
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        language={language}
      />

      {commandOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            open={commandOpen}
            onClose={() => setCommandOpen(false)}
            language={language}
            onLanguageChange={handleLanguageChange}
            themePreference={themePreference}
            onThemeChange={onThemeChange}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App({
  initialPath,
  initialLanguage,
}: {
  initialPath?: string;
  initialLanguage?: Language;
} = {}) {
  const initialPathLanguage = extractPathLanguage(
    initialPath ?? (typeof window === "undefined" ? "/" : window.location.pathname),
  );
  const [language, setLanguage] = useState<Language>(
    () => initialLanguage ?? initialPathLanguage ?? "en",
  );

  useEffect(() => {
    if (initialPathLanguage !== null) return;
    const preferred = readStoredLanguage() ?? detectLanguage();
    setLanguage((current) => (preferred !== current ? preferred : current));
  }, [initialPathLanguage]);
  const [themePreference, setThemePreference] = useState<ThemePreference>("system");
  const [systemTheme, setSystemTheme] = useState<Theme>("dark");
  const [themeHydrated, setThemeHydrated] = useState(false);
  const theme = resolveTheme(themePreference, systemTheme);

  useEffect(() => {
    setThemePreference(readStoredTheme());
    setSystemTheme(getSystemTheme());
    setThemeHydrated(true);
  }, []);

  useEffect(() => {
    if (!themeHydrated) return;
    applyTheme(theme);
    applyPlanetTheme(theme);
  }, [theme, themeHydrated]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystemTheme(media.matches ? "dark" : "light");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  /**
   * Swapping the palette repaints every surface at once, which reads as a
   * flash. Let the browser cross-fade it, opening from the corner where the
   * theme control (and its lamp) live.
   */
  const changeTheme = useCallback((preference: ThemePreference) => {
    persistTheme(preference);
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = (
      document as Document & {
        startViewTransition?: (update: () => void) => { finished?: Promise<unknown> };
      }
    ).startViewTransition;

    if (typeof start !== "function" || reduceMotion) {
      suppressTransitions(() => setThemePreference(preference));
      return;
    }

    const root = document.documentElement;
    root.dataset.transition = "theme";
    root.style.setProperty("--theme-x", "calc(100% - 5.5rem)");
    root.style.setProperty("--theme-y", "2.25rem");
    const transition = start.call(document, () => {
      flushSync(() => setThemePreference(preference));
    });
    const clearTransition = () => {
      if (root.dataset.transition === "theme") {
        delete root.dataset.transition;
      }
    };
    if (transition?.finished && typeof transition.finished.finally === "function") {
      void transition.finished.finally(clearTransition);
    } else {
      window.setTimeout(clearTransition, 520);
    }
  }, []);

  return (
    <RouterProvider initialPath={initialPath}>
      <Site
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        themePreference={themePreference}
        onThemeChange={changeTheme}
      />
    </RouterProvider>
  );
}
