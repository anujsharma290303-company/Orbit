import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./styles/tokens.css";
import "./styles/animation.css";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "./contexts/Theme/ThemeProvider.tsx";
import { FavouritesProvider } from "./contexts/favourites/FavouritesProvider.tsx";
import { SearchHistoryProvider } from "./contexts/SearchHistory/SearchHistoryContext.tsx";
import React from "react";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        {" "}
        {/* ← wrap everything */}
        <ThemeProvider>
          <FavouritesProvider>
            <SearchHistoryProvider>
              <App />
            </SearchHistoryProvider>
          </FavouritesProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
