import type React from "react";
import { ThemeProvider } from "../../contexts/Theme/ThemeProvider";
import { FavouritesProvider } from "../../contexts/favourites/FavouritesProvider";
import {
  SearchHistoryProvider,
  useSearchHistory,
} from "../../contexts/SearchHistory/SearchHistoryContext";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SettingsPage from "./SettingsPage";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../../mocks/server";

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SearchHistoryProvider>
        <FavouritesProvider>{children}</FavouritesProvider>
      </SearchHistoryProvider>
    </ThemeProvider>
  );
}

function SearchHistoryProbe() {
  const { searches, addSearch } = useSearchHistory();

  return (
    <>
      <span data-testid="search-count">{searches.length}</span>
      <button onClick={() => addSearch("react")}>Add Search</button>
    </>
  );
}

let modalRoot: HTMLDivElement;
beforeEach(() => {
  localStorage.clear();

  modalRoot = document.createElement("div");
  modalRoot.setAttribute("id", "modal-root");
  document.body.appendChild(modalRoot);
});

afterEach(() => {
  document.body.removeChild(modalRoot);
});

describe("Settings Page", () => {
  it("Renders Current Theme", () => {
    render(<SettingsPage />, { wrapper: Wrapper });
    expect(screen.getByText("light")).toBeInTheDocument();
  });
  it("Clicking Toggle Changes Theme", async () => {
    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /toggleTheme/i }));
    expect(screen.getByText("dark")).toBeInTheDocument();
  });
  it("Modal is Closed by Default", () => {
    render(<SettingsPage />, { wrapper: Wrapper });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("clicking clear favourites opens modal ", async () => {
    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /clear favourites/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
  });
  it("Clicking Cancel Closes Modal", async () => {
    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /clear favourites/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("Clicking Confirm Clears Favourites and Closes Modal",async()=>{
    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /clear favourites/i }));
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  })

  it("clears search history when clear button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SettingsPage />
        <SearchHistoryProbe />
      </>,
      { wrapper: Wrapper },
    );

    await user.click(screen.getByRole("button", { name: /add search/i }));
    expect(screen.getByTestId("search-count")).toHaveTextContent("1");

    await user.click(
      screen.getByRole("button", { name: /clear search history/i }),
    );
    expect(screen.getByTestId("search-count")).toHaveTextContent("0");
  });

  it("renders github token input", () => {
    render(<SettingsPage />, { wrapper: Wrapper });
    expect(screen.getByLabelText(/personal access token/i)).toBeInTheDocument();
  });

  it("renders test connection button", () => {
    render(<SettingsPage />, { wrapper: Wrapper });
    expect(
      screen.getByRole("button", { name: /test connection/i }),
    ).toBeInTheDocument();
  });

  it("shows success message for valid token", async () => {
    server.use(
      http.get("https://api.github.com/user", ({ request }) => {
        const authHeader = request.headers.get("Authorization");
        if (authHeader === "Bearer valid-token") {
          return HttpResponse.json({ login: "octocat" }, { status: 200 });
        }
        return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
      }),
    );

    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: Wrapper });

    await user.type(
      screen.getByLabelText(/personal access token/i),
      "valid-token",
    );
    await user.click(screen.getByRole("button", { name: /test connection/i }));

    expect(await screen.findByText(/connection successful\./i)).toBeInTheDocument();
  });

  it("shows error message for invalid token", async () => {
    server.use(
      http.get("https://api.github.com/user", () => {
        return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
      }),
    );

    const user = userEvent.setup();
    render(<SettingsPage />, { wrapper: Wrapper });

    await user.type(
      screen.getByLabelText(/personal access token/i),
      "invalid-token",
    );
    await user.click(screen.getByRole("button", { name: /test connection/i }));

    expect(
      await screen.findByText(/connection failed\. check token\./i),
    ).toBeInTheDocument();
  });
});
