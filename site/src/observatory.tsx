import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Dashboard from "../../examples/dashboard";
import { Links } from "./links";

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <main>
      <Dashboard />
    </main>
    <Links here="Observatory" />
  </StrictMode>,
);
