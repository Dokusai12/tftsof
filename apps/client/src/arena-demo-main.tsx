import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ArenaDemo } from "./arena-demo.js";
import "./arena-demo.css";

const root = document.getElementById("root");
if (root === null) {
  throw new Error("Missing #root element.");
}

createRoot(root).render(
  <StrictMode>
    <ArenaDemo />
  </StrictMode>,
);
