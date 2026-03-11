import { describe, expect, it } from "vitest";
import {
  isNonEmptyString,
  isPositiveNumber,
  isValidGitHubUsername,
  isValidSearchQuery,
  isValidUrl,
} from "../validators";

describe("isValidUrl", () => {
  it("returns true for valid http URL", () => {
    expect(isValidUrl("http://example.com")).toBe(true);
  });

  it("returns true for valid https URL", () => {
    expect(isValidUrl("https://example.com/path?x=1")).toBe(true);
  });

  it("returns false for empty string", () => {
    expect(isValidUrl("")).toBe(false);
  });

  it("returns false for missing protocol", () => {
    expect(isValidUrl("example.com")).toBe(false);
  });

  it("returns false for malformed URL", () => {
    expect(isValidUrl("http://exa mple.com")).toBe(false);
  });
});

describe("isNonEmptyString", () => {
  it("returns true for normal string", () => {
    expect(isNonEmptyString("hello")).toBe(true);
  });

  it("returns false for empty string", () => {
    expect(isNonEmptyString("")).toBe(false);
  });

  it("returns false for whitespace only", () => {
    expect(isNonEmptyString("   \t\n")).toBe(false);
  });

  it("returns false for number input", () => {
    expect(isNonEmptyString(42)).toBe(false);
  });

  it("returns false for null input", () => {
    expect(isNonEmptyString(null)).toBe(false);
  });
});

describe("isPositiveNumber", () => {
  it("returns true for positive number", () => {
    expect(isPositiveNumber(1)).toBe(true);
  });

  it("returns false for zero", () => {
    expect(isPositiveNumber(0)).toBe(false);
  });

  it("returns false for negative number", () => {
    expect(isPositiveNumber(-1)).toBe(false);
  });

  it("returns false for NaN", () => {
    expect(isPositiveNumber(Number.NaN)).toBe(false);
  });

  it("returns false for string input", () => {
    expect(isPositiveNumber("1")).toBe(false);
  });
});

describe("isValidGitHubUsername", () => {
  it("returns true for valid username", () => {
    expect(isValidGitHubUsername("user-name-123")).toBe(true);
  });

  it("returns true for single character", () => {
    expect(isValidGitHubUsername("a")).toBe(true);
  });

  it("returns false for starts with hyphen", () => {
    expect(isValidGitHubUsername("-username")).toBe(false);
  });

  it("returns false for ends with hyphen", () => {
    expect(isValidGitHubUsername("username-")).toBe(false);
  });

  it("returns false for over 39 characters", () => {
    expect(isValidGitHubUsername("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")).toBe(
      false,
    );
  });

  it("returns false for special characters", () => {
    expect(isValidGitHubUsername("user_name")).toBe(false);
  });
});

describe("isValidSearchQuery", () => {
  it("returns true for normal query", () => {
    expect(isValidSearchQuery("react hooks")).toBe(true);
  });

  it("returns false for empty string", () => {
    expect(isValidSearchQuery("")).toBe(false);
  });

  it("returns false for whitespace only", () => {
    expect(isValidSearchQuery("    ")).toBe(false);
  });

  it("returns false for over 256 characters", () => {
    expect(isValidSearchQuery("a".repeat(257))).toBe(false);
  });
});
