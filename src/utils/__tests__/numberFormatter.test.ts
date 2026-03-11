import { describe, expect, it } from "vitest";
import { numberFormatter } from "../formatters/numberFormatter";

describe("numberFormatter", () => {
  it("returns normal number if < 1000", () => {
    expect(numberFormatter(999)).toBe("999");
  });

  it("formats thousands", () => {
    expect(numberFormatter(12000)).toBe("12k");
  });
  it("formats thousands second", () => {
    expect(numberFormatter(1200)).toBe("1.2k");
  });
  

  it("formats millions", () => {
    expect(numberFormatter(2500000)).toBe("2.5M");
  });
});