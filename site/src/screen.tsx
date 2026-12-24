import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Boardroom from "../../examples/boardroom";
import { Links } from "./links";

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <main>
      <Boardroom />
    </main>
    <Links here="Control room" />
  </StrictMode>,
);
