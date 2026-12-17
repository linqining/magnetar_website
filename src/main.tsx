import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { I18nProvider } from "./lib/i18n";
import { routes } from "./routes";

import "./index.css";
import "./wxz-fonts.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      <I18nProvider>
        <RouterProvider router={createBrowserRouter(routes)} />
      </I18nProvider>
    </HelmetProvider>
  </StrictMode>,
);
