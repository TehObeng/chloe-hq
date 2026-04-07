import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "./i18n";
import { App } from "./App";
import { AppCrashBoundary } from "./components/shared/AppCrashBoundary";
import "./styles/globals.css";

function registerGlobalCrashHandlers(): void {
  window.addEventListener("error", (event) => {
    console.error("[Chloe HQ] Unhandled window error", event.error ?? event.message);
  });
  window.addEventListener("unhandledrejection", (event) => {
    console.error("[Chloe HQ] Unhandled promise rejection", event.reason);
  });
}

registerGlobalCrashHandlers();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppCrashBoundary>
      <HashRouter>
        <App />
      </HashRouter>
    </AppCrashBoundary>
  </StrictMode>,
);
