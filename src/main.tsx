import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { CataloguePage } from "./pages/CataloguePage";
import { CharacteristicPage } from "./pages/CharacteristicPage";
import { CharacteristicsPage } from "./pages/CharacteristicsPage";
import { FlagPage } from "./pages/FlagPage";
import { NotFoundPage } from "./pages/NotFoundPage";

const root = document.getElementById("root");
if (!root) {
  throw new Error("index.html has no #root element");
}

// Without transitions, the search box and checkbox stay in step with the address bar.
createRoot(root).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<CataloguePage />} />
          <Route path="flag/:code" element={<FlagPage />} />
          <Route path="characteristics" element={<CharacteristicsPage />} />
          <Route path="characteristics/:group/:id" element={<CharacteristicPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
