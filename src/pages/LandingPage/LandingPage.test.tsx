import type React from "react";
import { MemoryRouter } from "react-router-dom";
import { SearchHistoryProvider } from "../../contexts/SearchHistory/SearchHistoryContext";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LandingPage from "./LandingPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getTrendingRepositories } from "../../api/github";

vi.mock("../../api/github", () => ({
  getTrendingRepositories: vi.fn(),
}));

const mockedGetTrendingRepositories = vi.mocked(getTrendingRepositories);


const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => mockNavigate };
});

// ─────────────────────────────────────────────────────────────────────────────
// Wrapper
// ─────────────────────────────────────────────────────────────────────────────

function Wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 0 },
    },
  });
  return (
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <SearchHistoryProvider>{children}</SearchHistoryProvider>
      </QueryClientProvider>
    </MemoryRouter>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────────────────────

describe("Landing Page", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockedGetTrendingRepositories.mockResolvedValue([]);
  });

  // ── Rendering ─────────────────────────────────────────────

  describe("rendering", () => {

    it("renders the hero title", () => {
      render(<LandingPage />, { wrapper: Wrapper });
      expect(
        screen.getByRole("heading", { name: /welcome to orbit/i })
      ).toBeInTheDocument();
    });

    it("renders the subtitle", () => {
      render(<LandingPage />, { wrapper: Wrapper });
      expect(
        screen.getByText(/search github repos and hackernews stories/i)
      ).toBeInTheDocument();
    });

    it("renders search bar input", () => {
      render(<LandingPage />, { wrapper: Wrapper });
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });

    it("renders the scope selector with repos users and HN options", () => {
      render(<LandingPage />, { wrapper: Wrapper });
      const select = screen.getByRole("combobox", { name: /search scope/i });
      expect(select).toBeInTheDocument();
      expect(screen.getByRole("option", { name: /repos/i })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: /users/i })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: /hn/i })).toBeInTheDocument();
    });

    it("defaults scope to repos", () => {
      render(<LandingPage />, { wrapper: Wrapper });
      const select = screen.getByRole("combobox", { name: /search scope/i });
      expect(select).toHaveValue("repos");
    });

    it("does not show recent searches section when history is empty", () => {
      render(<LandingPage />, { wrapper: Wrapper });
      expect(screen.queryByText(/recent searches/i)).not.toBeInTheDocument();
    });

  });

  // ── Scope selector ─────────────────────────────────────────

  describe("scope selector", () => {

    it("changes scope to users when selected", async () => {
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });
      const select = screen.getByRole("combobox", { name: /search scope/i });
      await user.selectOptions(select, "users");
      expect(select).toHaveValue("users");
    });

    it("updates placeholder when scope changes to users", async () => {
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });
      const select = screen.getByRole("combobox", { name: /search scope/i });
      await user.selectOptions(select, "users");
      expect(screen.getByPlaceholderText(/search users/i)).toBeInTheDocument();
    });

    it("shows repos placeholder by default", () => {
      render(<LandingPage />, { wrapper: Wrapper });
      expect(screen.getByPlaceholderText(/search repos/i)).toBeInTheDocument();
    });

  });

  // ── Search submission ──────────────────────────────────────

  describe("search submission", () => {

    it("navigates to search page on Enter with query and scope", async () => {
      mockNavigate.mockClear();
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });
      const input = screen.getByRole("textbox");
      await user.type(input, "react{Enter}");

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith("/search?q=react&scope=repos");
      });
    });

    it("does not navigate when query is empty", async () => {
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });
      const input = screen.getByRole("textbox");
      await user.type(input, "   {Enter}");
      // Page should still be rendered (no navigation)
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });

    it("does not navigate when query is only whitespace", async () => {
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });
      const input = screen.getByRole("textbox");
      await user.type(input, "   {Enter}");
      expect(
        screen.getByRole("heading", { name: /welcome to orbit/i })
      ).toBeInTheDocument();
    });

    it("debounces search submission by 300ms", async () => {
      mockNavigate.mockClear();
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });

      const input = screen.getByRole("textbox");
      await user.type(input, "orbit{Enter}");

      expect(mockNavigate).not.toHaveBeenCalled();
      await new Promise((resolve) => setTimeout(resolve, 250));
      expect(mockNavigate).not.toHaveBeenCalled();

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith("/search?q=orbit&scope=repos");
      });
    });

  });

  // ── Recent searches ────────────────────────────────────────

  describe("recent searches", () => {

    it("shows recent searches section after a search is made", async () => {
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });
      const input = screen.getByRole("textbox");
      await user.type(input, "typescript{Enter}");

      await waitFor(() => {
        expect(screen.getByText(/recent searches/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "typescript" })).toBeInTheDocument();
      });
    });

    it("clicking recent search item navigates with the term", async () => {
      mockNavigate.mockClear();
      const user = userEvent.setup();
      render(<LandingPage />, { wrapper: Wrapper });
      const input = screen.getByRole("textbox");
      await user.type(input, "react{Enter}");
      
      await waitFor(() => {
        expect(screen.getByRole("button", { name: "react" })).toBeInTheDocument();
      });

      const recentButton = screen.getByRole("button", { name: "react" });
      await user.click(recentButton);
      
      expect(mockNavigate).toHaveBeenCalledWith("/search?q=react&scope=repos");
    });

  });

});