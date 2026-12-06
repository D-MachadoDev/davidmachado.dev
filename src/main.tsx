import { createRoot, hydrateRoot } from "react-dom/client"; // EntryPoint React 18+, expone createRoot/hydrateRoot, "client" indica APIs para el navegador
import App from "./app/App"; // export default sin {}
import { isLanguage, type Language } from "./app/i18n";
import { initAnalytics } from "./app/lib/analytics";
import "./styles/index.css"; // css Global en el bundle(dist)
import "./styles/motion.css"; // GPU-composited transitions & scroll reveals

initAnalytics();

if (typeof window !== "undefined" && typeof console !== "undefined") {
	console.info(
		"%cDavid Machado %c· .NET 10 / TypeScript / PostgreSQL — press Cmd/Ctrl+K anywhere.",
		"font-weight:600;color:#3B82F6;",
		"color:#94A3B8;",
	);
}

const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error("Root element #root not found");
}

const docLang = document.documentElement.lang;
const ssrLanguage: Language | undefined = isLanguage(docLang) ? docLang : undefined;

if (rootElement.hasChildNodes()) {
	hydrateRoot(rootElement, <App initialLanguage={ssrLanguage} />);
} else {
	createRoot(rootElement).render(<App />);
}
