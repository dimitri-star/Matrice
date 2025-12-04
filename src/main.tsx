import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

// Gestion d'erreur globale pour éviter les écrans blancs
try {
  const root = createRoot(rootElement);
  root.render(<App />);
} catch (error) {
  console.error("Erreur lors du rendu de l'application:", error);
  const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
  rootElement.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: center; height: 100vh; flex-direction: column; font-family: system-ui, -apple-system, sans-serif; padding: 20px; text-align: center;">
      <h1 style="color: #dc2626; margin-bottom: 16px;">Erreur de chargement</h1>
      <p style="color: #4b5563; margin-bottom: 8px;">Une erreur est survenue lors du chargement de l'application.</p>
      <p style="color: #6b7280; font-size: 14px; margin-bottom: 24px; max-width: 600px;">${errorMessage}</p>
      <button onclick="window.location.reload()" style="margin-top: 20px; padding: 12px 24px; cursor: pointer; background: #2563eb; color: white; border: none; border-radius: 6px; font-size: 16px;">
        Recharger la page
      </button>
      <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">Vérifiez la console du navigateur (F12) pour plus de détails.</p>
    </div>
  `;
}

// Gestion des erreurs non capturées
window.addEventListener('error', (event) => {
  console.error('Erreur globale:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Promesse rejetée non gérée:', event.reason);
});
