import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Dashboard from "../../examples/dashboard";

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <main>
      <Dashboard />
    </main>
  </StrictMode>,
);
