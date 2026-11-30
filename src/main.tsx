import { createRoot } from "react-dom/client"; // EntryPoint React 18+, expone createRoot, "client" indica APIs para el cliente(navegador)
import App from "./app/App"; // export dafault sin {}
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
createRoot(rootElement).render(<App />);
  
