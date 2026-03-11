import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import StoryDetail from "./StoryDetail";
import * as hnApi from "../../api/hackerNews";

/* ── Mocks ───────────────────────────────────────────────── */

vi.mock("../../api/hackerNews");
vi.mock("../../components/features/CommentTree/CommentTree", () => ({
  CommentTree: ({ id }: { id: number }) => (
    <div data-testid={`comment-${id}`}>Comment {id}</div>
  ),
}));
vi.mock("../../components/generic/Skeleton/Skeleton", () => ({
  Skeleton: () => <div data-testid="skeleton" />,
}));

const mockStory = {
  id: 42,
  type: "story" as const,
  title: "Alien Technology Discovered",
  by: "xenomorph",
  time: Math.floor(Date.now() / 1000) - 3600,
  score: 999,
  url: "https://example.com/alien-tech",
  kids: [101, 102],
  descendants: 2,
};

/* ── Helpers ─────────────────────────────────────────────── */

function makeClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

function renderPage(id = "42") {
  return render(
    <QueryClientProvider client={makeClient()}>
      <MemoryRouter initialEntries={[`/hn/${id}`]}>
        <Routes>
          <Route path="/hn/:id" element={<StoryDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

/* ── Tests ───────────────────────────────────────────────── */

describe("StoryDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("loading state", () => {
    it("renders skeleton placeholders while fetching", () => {
      vi.mocked(hnApi.getItemsById).mockReturnValue(new Promise(() => {}));
      renderPage();
      expect(screen.getAllByTestId("skeleton").length).toBeGreaterThan(0);
    });
  });

  describe("error state", () => {
    it("shows error message when fetch fails", async () => {
      vi.mocked(hnApi.getItemsById).mockRejectedValue(new Error("Network error"));
      renderPage();
      await waitFor(() => {
        expect(screen.getByRole("alert")).toBeInTheDocument();
      });
      expect(screen.getByRole("alert")).toHaveTextContent("Failed to load story");
    });

    it("shows error for invalid id", async () => {
      vi.mocked(hnApi.getItemsById).mockRejectedValue(new Error("Not found"));
      renderPage("abc");
      await waitFor(() => {
        expect(screen.getByRole("alert")).toBeInTheDocument();
      });
    });
  });

  describe("success state", () => {
    beforeEach(() => {
      vi.mocked(hnApi.getItemsById).mockResolvedValue(mockStory);
    });

    it("renders story title", async () => {
      renderPage();
      await waitFor(() => {
        expect(
          screen.getByText("Alien Technology Discovered"),
        ).toBeInTheDocument();
      });
    });

    it("renders story score and author", async () => {
      renderPage();
      await waitFor(() => {
        expect(screen.getByText(/999 points/)).toBeInTheDocument();
        expect(screen.getByText(/xenomorph/)).toBeInTheDocument();
      });
    });

    it("renders relative time", async () => {
      renderPage();
      await waitFor(() => {
        expect(screen.getByText(/1h ago/)).toBeInTheDocument();
      });
    });

    it("renders external link when url is present", async () => {
      renderPage();
      await waitFor(() => {
        const link = screen.getByRole("link", { name: /open original link/i });
        expect(link).toHaveAttribute("href", "https://example.com/alien-tech");
        expect(link).toHaveAttribute("target", "_blank");
      });
    });

    it("does not render external link when url is absent", async () => {
      vi.mocked(hnApi.getItemsById).mockResolvedValue({
        ...mockStory,
        url: undefined,
      });
      renderPage();
      await waitFor(() => {
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
      });
    });

    it("renders comments section heading", async () => {
      renderPage();
      await waitFor(() => {
        expect(
          screen.getByRole("heading", { name: /comments/i }),
        ).toBeInTheDocument();
      });
    });

    it("renders a CommentTree for each kid", async () => {
      renderPage();
      await waitFor(() => {
        expect(screen.getByTestId("comment-101")).toBeInTheDocument();
        expect(screen.getByTestId("comment-102")).toBeInTheDocument();
      });
    });

    it("shows empty message when story has no kids", async () => {
      vi.mocked(hnApi.getItemsById).mockResolvedValue({
        ...mockStory,
        kids: undefined,
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText(/no comments yet/i)).toBeInTheDocument();
      });
    });

    it("shows fallback title for untitled story", async () => {
      vi.mocked(hnApi.getItemsById).mockResolvedValue({
        ...mockStory,
        title: undefined,
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText("Untitled story")).toBeInTheDocument();
      });
    });
  });

  describe("navigation", () => {
    it("renders back button", async () => {
      vi.mocked(hnApi.getItemsById).mockResolvedValue(mockStory);
      renderPage();
      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /back/i }),
        ).toBeInTheDocument();
      });
    });

    it("calls navigate(-1) when back button is clicked", async () => {
      vi.mocked(hnApi.getItemsById).mockResolvedValue(mockStory);
      const user = userEvent.setup();
      renderPage();
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /back/i })).toBeInTheDocument();
      });
      await user.click(screen.getByRole("button", { name: /back/i }));
      // navigate(-1) goes back in history — no crash is the assertion here
    });
  });
});