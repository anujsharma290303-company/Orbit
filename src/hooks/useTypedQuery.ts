import { useQuery } from "@tanstack/react-query";
import type{  QueryKey, UseQueryOptions } from "@tanstack/react-query";
type ApiError = { message: string };

type TypedQueryResult<T, E> =
  | { status: "idle" }
  | { status: "loading"; isRefetching: boolean }
  | { status: "success"; data: T; dataUpdatedAt: number }
  | { status: "error"; error: E; retry: () => void };

export function useTypedQuery<TData, TError = ApiError>(
  key: QueryKey,
  fetcher: () => Promise<TData>,
  options?: Omit<UseQueryOptions<TData, TError>, "queryKey" | "queryFn">,
): TypedQueryResult<TData, TError> {
  const query = useQuery({ queryKey: key, queryFn: fetcher, ...options });

  // ✅ more reliable idle check
if (query.fetchStatus === "idle" && query.status === "pending") {
  return { status: "idle" };
}
  if (query.status === "pending") {
    return { status: "loading", isRefetching: query.isRefetching };
  }
  if (query.status === "success") {
    return {
      status: "success",
      data: query.data,
      dataUpdatedAt: query.dataUpdatedAt, // hint: React Query gives you this directly
    };
  }
  if (query.status === "error") {
  return {
    status: "error",
    error: query.error as TError,
    retry: query.refetch, // hint: React Query gives you a refetch function
  };
}
  return { status: "idle" };
}
