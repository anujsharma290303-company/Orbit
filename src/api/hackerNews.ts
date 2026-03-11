import type{ HNItem } from "../types/hacker";
const BASE_URL = "https://hacker-news.firebaseio.com/v0";

export type HNFeedType = "top" | "new" | "best" | "ask" | "show";

function getFeedPath(type: HNFeedType): string {
  switch (type) {
    case "new":
      return "newstories";
    case "best":
      return "beststories";
    case "ask":
      return "askstories";
    case "show":
      return "showstories";
    default:
      return "topstories";
  }
}

export async function getTopStories(): Promise<number[]> {
  const response = await fetch(`${BASE_URL}/topstories.json`);
  if (!response.ok) throw new Error(`HackerNews Request failed ${response.status}`);
  return response.json();
}

export async function getStoriesByType(type: HNFeedType): Promise<number[]> {
  const response = await fetch(`${BASE_URL}/${getFeedPath(type)}.json`);
  if (!response.ok) throw new Error(`HackerNews Request failed ${response.status}`);
  return response.json();
}

export async function getItemsById(id: number): Promise<HNItem> {
  const response = await fetch(`${BASE_URL}/item/${id}.json`);
  if (!response.ok) throw new Error(`HackerNews Request failed ${response.status}`);
  return response.json();
}