import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SettingsProvider } from "@/stores/settings";
import { MainLayout } from "@/layouts/MainLayout";
import { ModView } from "@/views/ModView";
import { ModDetails } from "@/views/ModDetails";
import { BlueprintsView } from "@/views/BlueprintsView";
import { ToolsView } from "@/views/ToolsView";
import { TutorialView } from "@/views/TutorialView";
import { InfoView } from "@/views/InfoView";
import { NotFound } from "@/views/NotFound";

export function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<ModView />} />
            <Route path="/mods" element={<Navigate to="/" replace />} />
            <Route path="/mods/:name" element={<ModDetails />} />
            <Route path="/blueprints" element={<BlueprintsView />} />
            <Route path="/tools" element={<ToolsView />} />
            <Route path="/tutorial" element={<TutorialView />} />
            <Route path="/info" element={<InfoView />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}

export default App;
