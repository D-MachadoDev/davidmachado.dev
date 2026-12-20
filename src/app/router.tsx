import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

export type Route =
  | { name: "home" }
  | { name: "projects" }
  | { name: "project"; id: string }
  | { name: "gallery" }
  | { name: "about" }
  | { name: "notFound" };

const PROJECT_PATH = /^\/projects\/([^/]+)$/;
const ES_PREFIX = /^\/es(?=\/|$)/;

export type PathLanguage = "es" | null;

export function extractPathLanguage(pathname: string): PathLanguage {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return ES_PREFIX.test(normalized) ? "es" : null;
}

export function stripLanguagePrefix(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (!ES_PREFIX.test(normalized)) return normalized;
  return normalized.slice(3) || "/";
}

export function withPathLanguage(href: string, pathLanguage: PathLanguage): string {
  if (!href.startsWith("/") || href.startsWith("//") || pathLanguage !== "es") {
    return href;
  }

  const match = /^([^?#]*)(.*)$/.exec(href);
  const rawPathname = match?.[1] ?? href;
  const suffix = match?.[2] ?? "";
  const cleanPathname = stripLanguagePrefix(rawPathname);

  if (
    cleanPathname !== "/" &&
    cleanPathname !== "/projects" &&
    !PROJECT_PATH.test(cleanPathname) &&
    cleanPathname !== "/gallery" &&
    cleanPathname !== "/about"
  ) {
    return href;
  }

  return cleanPathname === "/" ? `/es${suffix}` : `/es${cleanPathname}${suffix}`;
}

export function parseRoute(pathname: string): Route {
  const path = stripLanguagePrefix(pathname);

  if (path === "/") return { name: "home" };
  if (path === "/projects") return { name: "projects" };
  if (path === "/gallery") return { name: "gallery" };
  if (path === "/about") return { name: "about" };

  const project = PROJECT_PATH.exec(path);
  if (project) {
    try {
      return { name: "project", id: decodeURIComponent(project[1]) };
    } catch {
      return { name: "notFound" };
    }
  }

  return { name: "notFound" };
}

export function routeKey(route: Route): string {
  return route.name === "project" ? `project:${route.id}` : route.name;
}

interface RouterValue {
  route: Route;
  path: string;
  pathLanguage: PathLanguage;
  navigate: (to: string) => void;
  replacePath: (to: string) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

function currentPath(): string {
  return typeof window === "undefined" ? "/" : window.location.pathname;
}

export function RouterProvider({
  children,
  initialPath,
}: {
  children: ReactNode;
  initialPath?: string;
}) {
  const [path, setPath] = useState(() => initialPath ?? currentPath());

  useEffect(() => {
    const onPopState = () => setPath(currentPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    // A fixed navbar must never cover the first heading after a reload or
    // browser scroll restoration. Internal links already reset immediately;
    // this also handles direct loads and back/forward navigation.
    void path;
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, [path]);

  const pathLanguage = extractPathLanguage(path);

  const navigate = useCallback((to: string) => {
    if (to === window.location.pathname + window.location.search) return;

    window.history.pushState({}, "", to);
    const nextPath = currentPath();
    setPath(nextPath);
    if (window.location.hash && nextPath === path) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [path]);

  const replacePath = useCallback((to: string) => {
    if (to === window.location.pathname + window.location.search) return;

    window.history.replaceState({}, "", to);
    setPath(currentPath());
  }, []);

  const value = useMemo<RouterValue>(
    () => ({ route: parseRoute(path), path, pathLanguage, navigate, replacePath }),
    [path, pathLanguage, navigate, replacePath],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const value = useContext(RouterContext);
  if (!value) {
    throw new Error("useRouter must be used inside RouterProvider");
  }
  return value;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
};

export function Link({ href, onClick, children, ...rest }: LinkProps) {
  const { navigate, pathLanguage } = useRouter();
  const internal = href.startsWith("/") && !href.startsWith("//");
  const resolvedHref = internal ? withPathLanguage(href, pathLanguage) : href;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!internal || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.currentTarget.target && event.currentTarget.target !== "_self") return;
    if (event.currentTarget.hasAttribute("download")) return;
    event.preventDefault();
    navigate(resolvedHref);
  };

  return (
    <a href={resolvedHref} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
