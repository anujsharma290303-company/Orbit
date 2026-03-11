import type React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { FavouritesProvider } from "../../contexts/favourites/FavouritesProvider";
import { server } from "../../mocks/server";
import { HackerNewsPage } from "./HackerNewsPage";

function createWrapper() {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
			},
		},
	});

	return function Wrapper({ children }: { children: React.ReactNode }) {
		return (
			<MemoryRouter>
				<QueryClientProvider client={queryClient}>
					<FavouritesProvider>{children}</FavouritesProvider>
				</QueryClientProvider>
			</MemoryRouter>
		);
	};
}

describe("HackerNewsPage", () => {
	it("shows skeleton while fetching", async () => {
		server.use(
			http.get("https://hacker-news.firebaseio.com/v0/topstories.json", async () => {
				await delay(250);
				return HttpResponse.json([1, 2, 3]);
			}),
		);

		render(<HackerNewsPage />, { wrapper: createWrapper() });

		expect(await screen.findAllByTestId("story-skeleton")).not.toHaveLength(0);
	});

	it("shows story list after loading", async () => {
		render(<HackerNewsPage />, { wrapper: createWrapper() });

		expect(await screen.findByText("Mocked HN Story 1")).toBeInTheDocument();
		expect(screen.getByText("Mocked HN Story 2")).toBeInTheDocument();
	});

	it("shows loaded stories and skeleton for pending stories during partial loading", async () => {
		server.use(
			http.get("https://hacker-news.firebaseio.com/v0/topstories.json", () => {
				return HttpResponse.json([1, 2, 3]);
			}),
			http.get("https://hacker-news.firebaseio.com/v0/item/:id.json", async ({ params }) => {
				const { id } = params;

				if (id === "3") {
					await delay(350);
				}

				return HttpResponse.json({
					id: Number(id),
					title: `Mocked HN Story ${id}`,
					by: "mock_user",
					score: 42,
					url: "https://example.com",
					time: Math.floor(Date.now() / 1000),
				});
			}),
		);

		render(<HackerNewsPage />, { wrapper: createWrapper() });

		expect(await screen.findByText("Mocked HN Story 1")).toBeInTheDocument();
		expect(screen.getByText("Mocked HN Story 2")).toBeInTheDocument();
		expect(screen.queryByText("Mocked HN Story 3")).not.toBeInTheDocument();
		expect(screen.getAllByTestId("story-skeleton")).toHaveLength(1);

		expect(await screen.findByText("Mocked HN Story 3")).toBeInTheDocument();
		await waitFor(() => {
			expect(screen.queryByTestId("story-skeleton")).not.toBeInTheDocument();
		});
	});

	it("shows error message when fetch fails", async () => {
		server.use(
			http.get("https://hacker-news.firebaseio.com/v0/topstories.json", () => {
				return new HttpResponse(null, { status: 500 });
			}),
		);

		render(<HackerNewsPage />, { wrapper: createWrapper() });

		expect(
			await screen.findByText(/failed to load hacker news stories/i),
		).toBeInTheDocument();
	});
});
