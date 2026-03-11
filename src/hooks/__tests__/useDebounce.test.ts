import { describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "../useDebounce";

describe("useDebounce", () => {
  it("returns initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("react", 500));
    expect(result.current).toBe("react");
  });
  it("updates value after delay", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: "r" } },
    );

    rerender({ value: "react" });

    // Advance time past the 500ms delay
    act(() => vi.advanceTimersByTime(500));

    expect(result.current).toBe("react");

    vi.useRealTimers();
  });
});
