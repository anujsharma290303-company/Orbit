import { describe, expect, it } from "vitest";
import {
  formatRelativeTime,
  numberFormatter,
  truncateText,
} from "../formatters";

describe("formatters barrel exports", () => {
  it("exports formatRelativeTime from index", () => {
    expect(typeof formatRelativeTime).toBe("function");
  });

  it("exports numberFormatter from index", () => {
    expect(typeof numberFormatter).toBe("function");
  });

  it("exports truncateText from index", () => {
    expect(typeof truncateText).toBe("function");
  });
});
