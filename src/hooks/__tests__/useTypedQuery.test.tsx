import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTypedQuery } from "../useTypedQuery";
import React from "react";
import { waitFor } from "@testing-library/react";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("useTypedQuery", () => {
  it("returns idle when query is disabled", () => {
    const { result } = renderHook(
      () =>
        useTypedQuery(["test"], () => Promise.resolve("data"), {
          enabled: false,
        }),
      { wrapper: createWrapper() },
    );
    expect(result.current.status).toBe("idle");
  });
  it("returns loading status while fetching", () => {
    const { result } = renderHook(
      () => useTypedQuery(["test"], () => new Promise(() => {})),
      { wrapper: createWrapper() },
    );
    expect(result.current.status).toBe("loading");
    // ❌ wrong - checking status again
    // expect(result.current.status).toBe(false);

    // ✅ correct - isRefetching is a field on loading state
    expect(
      (result.current as { status: "loading"; isRefetching: boolean })
        .isRefetching,
    ).toBe(false);
  });

  it("returns success status with data", async () => {
    const { result } = renderHook(
      () => useTypedQuery(["test"], () => Promise.resolve("hello")),
      { wrapper: createWrapper() },
    );

    // ✅ wait for query to resolve before asserting
    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });

    // ✅ access data correctly after narrowing the type
    const success = result.current as {
      status: "success";
      data: string;
      dataUpdatedAt: number;
    };
    expect(success.data).toBe("hello");
    expect(success.dataUpdatedAt).toBeGreaterThan(0); // timestamp, not a fixed number
  });
  it("returns error status when fetch fails", async () => {
    const { result } = renderHook(
      () => useTypedQuery(["test"], () => Promise.reject("Api Fail")),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    const error = result.current as {
      status: "error";
      error: unknown;
      retry: () => void;
    };

    // ❌ typo - "Api FAIl" won't match "Api Fail"
    expect(error.error).toBe("Api Fail"); // ✅ match exactly

    // ✅ also test retry exists
    expect(typeof error.retry).toBe("function");
  });
});
