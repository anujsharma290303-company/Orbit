import type React from "react";
import { FavouritesProvider } from "../../contexts/favourites/FavouritesProvider";
import type { GitHubRepo } from "../../types/github";
import type { HNItem } from "../../types/hacker";
import { useFavourites } from "../../contexts/favourites/useFavourites";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import FavouritesPage from "./FavouritesPage";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

export const exampleRepo: GitHubRepo = {
  id: 10270250,
  name: "react",
  full_name: "facebook/react",
  description: "The library for web and native user interfaces.",
  html_url: "https://github.com/facebook/react",
  stargazers_count: 220000,
  forks_count: 45000,
  language: "JavaScript",
  license: { name: "MIT License", spdx_id: "MIT" },
  owner: {
    login: "facebook",
    avatar_url: "https://avatars.githubusercontent.com/u/69631?v=4",
    html_url: "https://github.com/facebook",
  },
  updated_at: "2024-11-14T10:30:00Z",
  topics: ["react", "javascript", "ui", "frontend", "declarative"],
  open_issues_count: 742,
};

export const exampleStory: HNItem = {
  id: 38250,
  type: "story",
  by: "pg",
  time: 1699963200,
  score: 342,
  title: "Show HN: I built a thing",
  url: "https://example.com/my-thing",
  kids: [1001, 1002, 1003],
  descendants: 42,
};

function PrePopulated({ children }: { children: React.ReactNode }) {
  const { addRepo, addStory } = useFavourites();
  useEffect(() => {
    addRepo(exampleRepo);
    addStory(exampleStory);
  }, [addRepo,addStory]);
  return <>{children}</>;
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter>
      <FavouritesProvider>{children}</FavouritesProvider>
    </MemoryRouter>
  );
}

function WrappedWithData({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter>
      <FavouritesProvider>
        <PrePopulated>{children}</PrePopulated>
      </FavouritesProvider>
    </MemoryRouter>
  );
}

describe("FavouritesPage", () => {
  it("renders repo tab and stories tab", () => {
    render(<FavouritesPage />, { wrapper: Wrapper });
    expect(screen.getByRole("button", { name: /repos/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /stories/i }),
    ).toBeInTheDocument();
  });

  it("shows repo tab by default", () => {
    render(<FavouritesPage />, { wrapper: Wrapper });

    expect(screen.getByRole("button", { name: /repos/i })).toHaveAttribute(
      "data-active",
      "true",
    );
    expect(screen.getByRole("button", { name: /stories/i })).toHaveAttribute(
      "data-active",
      "false",
    );
  });

  it("Clicking Stories Tab Shows Stories", async () => {
    const user = userEvent.setup();
    render(<FavouritesPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /stories/i }));
    expect(screen.getByRole("button", { name: /stories/i })).toHaveAttribute(
      "data-active",
      "true",
    );
    expect(screen.getByRole("button", { name: /repos/i })).toHaveAttribute(
      "data-active",
      "false",
    );
  });
  it("click repo tab shows repo back", async () => {
    const user = userEvent.setup();
    render(<FavouritesPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /stories/i }));
    await user.click(screen.getByRole("button", { name: /repos/i }));
    expect(screen.getByRole("button", { name: /repos/i })).toHaveAttribute(
      "data-active",
      "true",
    );
  });
  it("click repo tab shows repo back", async () => {
    const user = userEvent.setup();
    render(<FavouritesPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /stories/i }));
    await user.click(screen.getByRole("button", { name: /repos/i }));
    expect(screen.getByRole("button", { name: /repos/i })).toHaveAttribute(
      "data-active",
      "true",
    );
  });
  it("shows empty message when no repos", () => {
    render(<FavouritesPage />, { wrapper: Wrapper });
    expect(screen.getByText(/no favourite repos yet/i)).toBeInTheDocument();
  });
  it("shows empty message when no stories", async () => {
    const user = userEvent.setup();
    render(<FavouritesPage />, { wrapper: Wrapper });
    await user.click(screen.getByRole("button", { name: /stories/i }));
    expect(screen.getByText(/no favourite stories yet/i)).toBeInTheDocument();
  });
  it("renders repo cards when repos exist", () => {
    render(<FavouritesPage />, { wrapper: WrappedWithData });
    expect(screen.getByRole("link", { name: "react" })).toBeInTheDocument();
  });

  it("renders story items  when stories exist", async () => {
    const user = userEvent.setup();
    render(<FavouritesPage />, { wrapper: WrappedWithData });
    await user.click(screen.getByRole("button", { name: /stories/i }));
    expect(screen.getByText("Show HN: I built a thing")).toBeInTheDocument();
  });

  it("renders export button", () => {
    render(<FavouritesPage />, { wrapper: Wrapper });
    expect(
      screen.getByRole("button", { name: /export json/i }),
    ).toBeInTheDocument();
  });

  it("clicking export creates download", async () => {
    const user = userEvent.setup();

    const createObjectURLSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:mock-url");
    const revokeObjectURLSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    render(<FavouritesPage />, { wrapper: WrappedWithData });

    await user.click(screen.getByRole("button", { name: /export json/i }));

    expect(createObjectURLSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURLSpy).toHaveBeenCalledWith("blob:mock-url");

    createObjectURLSpy.mockRestore();
    revokeObjectURLSpy.mockRestore();
    clickSpy.mockRestore();
  });
});
