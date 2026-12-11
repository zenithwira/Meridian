import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// A fresh site visit (no in-page hash) must always land on the hero banner at
// the very top. A leftover #customise fragment or browser scroll restoration
// could otherwise reopen the long landing page halfway down. Disable scroll
// restoration and, only when there is no explicit deep-link hash, force the
// viewport back to the top before React mounts.
if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}
const hasDeepLink = window.location.hash && window.location.hash !== "#top";
if (!hasDeepLink) {
  if (window.location.hash === "#top") {
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
  }
  window.scrollTo(0, 0);
  // Belt-and-braces: scroll again after the next paint in case the browser
  // re-applies a cached position once the document is laid out.
  window.requestAnimationFrame(() => window.scrollTo(0, 0));
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
