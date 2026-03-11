import { describe, it, expect } from "vitest";
import { server } from "../../mocks/server";
import { http, HttpResponse } from "msw";
import { searchRepositories, searchUsers, getRepository } from "../github";

// ── searchRepositories ────────────────────────────────────────────────────────

describe("searchRepositories", () => {
  it("returns a list of repos on success", async () => {
    const results = await searchRepositories("react");
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ id: 1, name: "react", stargazers_count: 100 });
  });

  it("returns multiple items when the handler provides them", async () => {
    server.use(
      http.get("https://api.github.com/search/repositories", () =>
        HttpResponse.json({
          total_count: 2,
          items: [
            { id: 1, name: "react", stargazers_count: 100 },
            { id: 2, name: "vue", stargazers_count: 200 },
          ],
        })
      )
    );
    const results = await searchRepositories("frontend");
    expect(results).toHaveLength(2);
    expect(results[1].name).toBe("vue");
  });

  it("returns an empty array when total_count is 0", async () => {
    server.use(
      http.get("https://api.github.com/search/repositories", () =>
        HttpResponse.json({ total_count: 0, items: [] })
      )
    );
    const results = await searchRepositories("zzznomatch");
    expect(results).toEqual([]);
  });

  it("throws with status code on 404 response", async () => {
    server.use(
      http.get("https://api.github.com/search/repositories", () =>
        HttpResponse.json({ message: "Not Found" }, { status: 404 })
      )
    );
    await expect(searchRepositories("react")).rejects.toThrow("404");
  });

  it("throws with status code on 500 server error", async () => {
    server.use(
      http.get("https://api.github.com/search/repositories", () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(searchRepositories("react")).rejects.toThrow("500");
  });
});

// ── searchUsers ───────────────────────────────────────────────────────────────

describe("searchUsers", () => {
  it("returns a list of users on success", async () => {
    const results = await searchUsers("torvalds");
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ id: 1, login: "torvalds" });
  });

  it("returns an empty array when no users found", async () => {
    server.use(
      http.get("https://api.github.com/search/users", () =>
        HttpResponse.json({ total_count: 0, items: [] })
      )
    );
    const results = await searchUsers("zzznomatch");
    expect(results).toEqual([]);
  });

  it("throws with status code on 403 rate-limit response", async () => {
    server.use(
      http.get("https://api.github.com/search/users", () =>
        HttpResponse.json({ message: "rate limit exceeded" }, { status: 403 })
      )
    );
    await expect(searchUsers("torvalds")).rejects.toThrow("403");
  });

  it("throws with status code on 500 server error", async () => {
    server.use(
      http.get("https://api.github.com/search/users", () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(searchUsers("torvalds")).rejects.toThrow("500");
  });
});

// ── getRepository ─────────────────────────────────────────────────────────────

describe("getRepository", () => {
  it("returns repo details for a valid owner/repo pair", async () => {
    const repo = await getRepository("facebook", "react");
    expect(repo).toMatchObject({ name: "react", full_name: "facebook/react" });
  });

  it("includes stargazers_count and forks_count in the response", async () => {
    const repo = await getRepository("facebook", "react");
    expect(repo.stargazers_count).toBeTypeOf("number");
    expect(repo.forks_count).toBeTypeOf("number");
  });

  it("throws with status code on 404 when repo does not exist", async () => {
    server.use(
      http.get("https://api.github.com/repos/:owner/:repo", () =>
        HttpResponse.json({ message: "Not Found" }, { status: 404 })
      )
    );
    await expect(getRepository("ghost", "no-such-repo")).rejects.toThrow("404");
  });

  it("throws with status code on 500 server error", async () => {
    server.use(
      http.get("https://api.github.com/repos/:owner/:repo", () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(getRepository("facebook", "react")).rejects.toThrow("500");
  });
});