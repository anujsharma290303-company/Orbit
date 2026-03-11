import { Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage/LandingPage";
import SearchResults from "./pages/SearchResults/SearchResults";
import RepoDetail from "./pages/RepoDetail/RepoDetail";
import { HackerNewsPage } from "./pages/HackerNews/HackerNewsPage";
import StoryDetail from "./pages/StoryDetail/StoryDetail";
import FavouritePage from "./pages/Favourites/FavouritesPage";
import SettingsPage from "./pages/Settings/SettingsPage";
import { AppShell } from "./components/layout/AppShell/AppShell";
export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/repo/:owner/:name" element={<RepoDetail />} />
        <Route path="/hn" element={<HackerNewsPage />} />
        <Route path="/hn/:id" element={<StoryDetail />} />
        <Route path="/favourites" element={<FavouritePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
