import { http, HttpResponse } from "msw";

export const handlers = [
  // ── GitHub ──────────────────────────────────────────────────────────────────
  http.get("https://api.github.com/search/repositories", () => {
    return HttpResponse.json({
      total_count: 1,
      items: [{ id: 1, name: "react", stargazers_count: 100 }],
    });
  }),

  http.get("https://api.github.com/search/users", () => {
    return HttpResponse.json({
      total_count: 1,
      items: [{ id: 1, login: "torvalds", avatar_url: "https://avatars.githubusercontent.com/u/1024025" }],
    });
  }),

  http.get("https://api.github.com/repos/:owner/:repo", ({ params }) => {
    const { owner, repo } = params;
    return HttpResponse.json({
      id: 1,
      name: repo,
      full_name: `${owner}/${repo}`,
      stargazers_count: 200,
      forks_count: 50,
      description: `Mocked repo: ${repo}`,
    });
  }),

  // ── HackerNews ───────────────────────────────────────────────────────────────
  http.get("https://hacker-news.firebaseio.com/v0/topstories.json", () => {
    return HttpResponse.json([1, 2, 3]);
  }),

  http.get("https://hacker-news.firebaseio.com/v0/item/:id.json", ({ params }) => {
    const { id } = params;
    return HttpResponse.json({
      id: Number(id),
      title: `Mocked HN Story ${id}`,
      by: "mock_user",
      score: 42,
      url: "https://example.com",
      time: Math.floor(Date.now() / 1000),
    });
  }),

  // ── Countries ────────────────────────────────────────────────────────────────
  http.get("https://restcountries.com/v3.1/name/:name", ({ params }) => {
    const { name } = params;
    return HttpResponse.json([
      {
        name: { common: name, official: `Republic of ${name}` },
        capital: ["Mock City"],
        population: 1000000,
        flags: { svg: "https://flagcdn.com/mock.svg" },
        region: "Mock Region",
      },
    ]);
  }),

  // ── Weather ──────────────────────────────────────────────────────────────────
  http.get("https://api.open-meteo.com/v1/forecast", () => {
    return HttpResponse.json({
      current_weather: {
        temperature: 22.5,
        windspeed: 10.3,
        weathercode: 1,
        time: new Date().toISOString(),
      },
    });
  }),
];