import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FavouritesProvider } from "../../contexts/favourites/FavouritesProvider";
import RepoDetail from "./RepoDetail";
import {
  getContributors,
  getIssues,
  getLanguages,
  getReadme,
  getRepo,
  getUser,
} from "../../api/github";
import { getLocationCoordinates, getWeather } from "../../api/weather";
import { getCountry } from "../../api/countries";

vi.mock("../../api/github", () => ({
  getRepo: vi.fn(),
  getReadme: vi.fn(),
  getLanguages: vi.fn(),
  getIssues: vi.fn(),
  getContributors: vi.fn(),
  getUser: vi.fn(),
}));

vi.mock("../../api/weather", () => ({
  getLocationCoordinates: vi.fn(),
  getWeather: vi.fn(),
}));

vi.mock("../../api/countries", () => ({
  getCountry: vi.fn(),
}));

const mockedGetRepo = vi.mocked(getRepo);
const mockedGetReadme = vi.mocked(getReadme);
const mockedGetLanguages = vi.mocked(getLanguages);
const mockedGetIssues = vi.mocked(getIssues);
const mockedGetContributors = vi.mocked(getContributors);
const mockedGetUser = vi.mocked(getUser);
const mockedGetLocationCoordinates = vi.mocked(getLocationCoordinates);
const mockedGetWeather = vi.mocked(getWeather);
const mockedGetCountry = vi.mocked(getCountry);

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

function renderRepoDetail() {
  const client = createQueryClient();

  return render(
    <MemoryRouter initialEntries={["/search?q=react", "/repo/facebook/react"]} initialIndex={1}>
      <QueryClientProvider client={client}>
        <FavouritesProvider>
          <Routes>
            <Route path="/search" element={<div>Search Results Page</div>} />
            <Route path="/repo/:owner/:name" element={<RepoDetail />} />
          </Routes>
        </FavouritesProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

function createDeferred<T>() {
  let resolveFn: (value: T) => void = () => {};
  const promise = new Promise<T>((resolve) => {
    resolveFn = resolve;
  });

  return {
    promise,
    resolve: resolveFn,
  };
}

beforeEach(() => {
  vi.clearAllMocks();

  mockedGetRepo.mockResolvedValue({
    id: 1,
    name: "react",
    full_name: "facebook/react",
    description: "A UI library",
    html_url: "https://github.com/facebook/react",
    stargazers_count: 220000,
    forks_count: 45000,
    language: "TypeScript",
    license: { name: "MIT License", spdx_id: "MIT" },
    owner: {
      login: "facebook",
      avatar_url: "https://avatars.githubusercontent.com/u/69631",
      html_url: "https://github.com/facebook",
    },
    updated_at: "2025-12-01T00:00:00Z",
    topics: ["react", "ui"],
    open_issues_count: 5,
  });

  mockedGetReadme.mockResolvedValue("# React\nLibrary README");
  mockedGetLanguages.mockResolvedValue({ TypeScript: 80, JavaScript: 20 });
  mockedGetIssues.mockResolvedValue([
    {
      id: 11,
      number: 123,
      title: "Issue one",
      html_url: "https://github.com/facebook/react/issues/123",
      created_at: "2025-11-20T00:00:00Z",
      state: "open",
    },
  ]);
  mockedGetContributors.mockResolvedValue([
    {
      id: 22,
      login: "dev-a",
      avatar_url: "https://avatars.githubusercontent.com/u/1",
      html_url: "https://github.com/dev-a",
      contributions: 42,
    },
  ]);
  mockedGetUser.mockResolvedValue({
    id: 33,
    login: "facebook",
    avatar_url: "https://avatars.githubusercontent.com/u/69631",
    html_url: "https://github.com/facebook",
    type: "Organization",
    location: "London, United Kingdom",
    followers: 100000,
  });
  mockedGetLocationCoordinates.mockResolvedValue({
    latitude: 51.5,
    longitude: -0.12,
    country: "United Kingdom",
  });
  mockedGetWeather.mockResolvedValue({
    temperature: 15,
    windspeed: 12,
    weathercode: 3,
    time: "2026-03-09T12:00",
  });
  mockedGetCountry.mockResolvedValue({
    name: { common: "United Kingdom", official: "United Kingdom" },
    capital: ["London"],
    population: 67000000,
    region: "Europe",
    flags: { png: "https://flagcdn.com/gb.png", svg: "https://flagcdn.com/gb.svg" },
    cca2: "GB",
  });
});

describe("RepoDetail", () => {
  it("loading state shows skeleton while fetching", async () => {
    const deferred = createDeferred<Awaited<ReturnType<typeof getRepo>>>();
    mockedGetRepo.mockReturnValueOnce(deferred.promise);

    renderRepoDetail();

    expect(screen.getAllByRole("presentation", { hidden: true }).length).toBeGreaterThan(0);

    deferred.resolve({
      id: 1,
      name: "react",
      full_name: "facebook/react",
      description: "A UI library",
      html_url: "https://github.com/facebook/react",
      stargazers_count: 220000,
      forks_count: 45000,
      language: "TypeScript",
      license: { name: "MIT License", spdx_id: "MIT" },
      owner: {
        login: "facebook",
        avatar_url: "https://avatars.githubusercontent.com/u/69631",
        html_url: "https://github.com/facebook",
      },
      updated_at: "2025-12-01T00:00:00Z",
      topics: ["react", "ui"],
      open_issues_count: 5,
    });

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "react" })).toBeInTheDocument();
    });
  });

  it("rendering shows repo name stars forks and topics", async () => {
    renderRepoDetail();

    expect(await screen.findByRole("heading", { name: "react" })).toBeInTheDocument();
    expect(screen.getByText(/220,000/)).toBeInTheDocument();
    expect(screen.getByText(/45,000/)).toBeInTheDocument();
    expect(screen.getAllByText("react").length).toBeGreaterThan(0);
    expect(screen.getByText("ui")).toBeInTheDocument();
  });

  it("tabs switching shows correct content", async () => {
    const user = userEvent.setup();
    renderRepoDetail();

    await screen.findByText("README");

    await user.click(screen.getByRole("button", { name: "Activity" }));
    expect(screen.getByText("Recent issues")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Related" }));
    expect(screen.getByText("Weather")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Overview" }));
    expect(screen.getByText("Language breakdown")).toBeInTheDocument();
  });

  it("overview tab shows language bar and licence", async () => {
    renderRepoDetail();

    expect(await screen.findByText("Language breakdown")).toBeInTheDocument();
    expect(screen.getByText("MIT License")).toBeInTheDocument();
    const segments = await screen.findAllByTestId("language-segment");
    expect(segments.length).toBeGreaterThan(0);
  });

  it("activity tab shows issues and contributors", async () => {
    const user = userEvent.setup();
    renderRepoDetail();

    await user.click(await screen.findByRole("button", { name: "Activity" }));

    expect(screen.getByText(/Issue one/)).toBeInTheDocument();
    expect(screen.getByAltText("dev-a")).toBeInTheDocument();
  });

  it("related tab shows weather and country info", async () => {
    const user = userEvent.setup();
    renderRepoDetail();

    await user.click(await screen.findByRole("button", { name: "Related" }));

    expect(screen.getByText(/15°C/)).toBeInTheDocument();
    expect(screen.getByText(/United Kingdom/)).toBeInTheDocument();
  });

  it("sticky header collapses on scroll", async () => {
    renderRepoDetail();

    await screen.findByRole("heading", { name: "react" });

    Object.defineProperty(window, "scrollY", {
      writable: true,
      value: 120,
    });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    await waitFor(() => {
      expect(screen.getByText("facebook/react").closest("header")).toHaveAttribute(
        "data-collapsed",
        "true",
      );
    });
  });

  it("navigation back button returns to search results", async () => {
    const user = userEvent.setup();
    renderRepoDetail();

    await user.click(await screen.findByRole("button", { name: /back/i }));

    expect(screen.getByText("Search Results Page")).toBeInTheDocument();
  });
});