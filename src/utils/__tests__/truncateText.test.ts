import { describe, it, expect } from "vitest";
import { truncateText } from "../formatters/truncateText";
describe("truncateText", () => {
  it("returns original text if shorter than max length", () => {
    expect(truncateText("Hello", 10)).toBe("Hello");
  });
  it("returns truncated text if greater than max length", () => {
    expect(truncateText("HelloWorld", 5)).toBe("Hello...");
  });
  it("returns empty text ", () => {
    expect(truncateText("", 5)).toBe("");
  });
});
