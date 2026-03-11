import { describe, it, expect } from "vitest";
import { server } from "../../mocks/server";
import { http, HttpResponse } from "msw";
import { getTopStories, getItemsById } from "../hackerNews";

// ── getTopStories ─────────────────────────────────────────────────────────────

describe("getTopStories", () => {
  it("returns an array of story IDs on success", async () => {
    const ids = await getTopStories();
    expect(Array.isArray(ids)).toBe(true);
    expect(ids).toEqual([1, 2, 3]);
  });

  it("returns a numeric array (not strings)", async () => {
    const ids = await getTopStories();
    ids.forEach((id) => expect(id).toBeTypeOf("number"));
  });

  it("returns an empty array when the feed is empty", async () => {
    server.use(
      http.get("https://hacker-news.firebaseio.com/v0/topstories.json", () =>
        HttpResponse.json([])
      )
    );
    const ids = await getTopStories();
    expect(ids).toEqual([]);
  });

  it("throws with status code on 500 server error", async () => {
    server.use(
      http.get("https://hacker-news.firebaseio.com/v0/topstories.json", () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(getTopStories()).rejects.toThrow("500");
  });

  it("throws with status code on 404 not found", async () => {
    server.use(
      http.get("https://hacker-news.firebaseio.com/v0/topstories.json", () =>
        new HttpResponse(null, { status: 404 })
      )
    );
    await expect(getTopStories()).rejects.toThrow("404");
  });
});

// ── getItemsById ──────────────────────────────────────────────────────────────

describe("getItemsById", () => {
  it("returns a story item with expected fields", async () => {
    const item = await getItemsById(1);
    expect(item).toMatchObject({
      id: 1,
      by: "mock_user",
      score: 42,
    });
  });

  it("echoes back the correct id matching the requested id", async () => {
    const item = await getItemsById(42);
    expect(item.id).toBe(42);
  });

  it("includes a url field in the response", async () => {
    const item = await getItemsById(1);
    expect(item).toHaveProperty("url");
  });

  it("includes a numeric time field in the response", async () => {
    const item = await getItemsById(1);
    expect(item).toHaveProperty("time");
    expect(item.time).toBeTypeOf("number");
  });

  it("throws with status code on 500 server error", async () => {
    server.use(
      http.get("https://hacker-news.firebaseio.com/v0/item/:id.json", () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(getItemsById(1)).rejects.toThrow("500");
  });

  it("throws with status code on 404 when item does not exist", async () => {
    server.use(
      http.get("https://hacker-news.firebaseio.com/v0/item/:id.json", () =>
        new HttpResponse(null, { status: 404 })
      )
    );
    await expect(getItemsById(99999)).rejects.toThrow("404");
  });
});