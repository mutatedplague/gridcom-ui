import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Boardroom from "../../examples/boardroom";

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <main>
      <Boardroom />
    </main>
  </StrictMode>,
);
