import { createRoot } from "react-dom/client"; // EntryPoint React 18+, expone createRoot, "client" indica APIs para el cliente(navegador)
import App from "./app/App"; // export dafault sin {}
import "./styles/index.css"; // css Global en el bundle(dist)
import "./styles/motion.css"; // GPU-composited transitions & scroll reveals

const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error("Root element #root not found");
}
createRoot(rootElement).render(<App />);
  
