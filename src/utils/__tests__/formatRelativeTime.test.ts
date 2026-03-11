import { describe, expect, it } from "vitest";
import { formatRelativeTime } from "../formatters/formatRelativeTime";
describe("formatRelativeTime", () => {
  it("returns 'just now ' for current time", () => {
    const now = new Date().toISOString();
    const result = formatRelativeTime(now);
    expect(result).toBe("just now");
  });
  it("returns '5 minutes ago ' ", () => {
    const date = new Date(Date.now() - 7 * 60 * 1000).toISOString();
    const result = formatRelativeTime(date);
    expect(result).toBe("7 minutes ago");
  });
  it("returns '5 hours ago ' ", () => {
    const date = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString();
    const result = formatRelativeTime(date);
    expect(result).toBe("5 hours ago");
  });
  it("returns '5 days ago ' ", () => {
    const date = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
    const result = formatRelativeTime(date);
    expect(result).toBe("5 days ago");
  });
  it("returns invalid date", () => {
    expect(formatRelativeTime("wrong")).toBe("invalid date");
  });
});
