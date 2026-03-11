import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useFilters } from "../useFilter";

type Product = {
  id: number;
  title: string;
  price: number;
  category: string;
  inStock: boolean;
};

const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: "Wireless Bluetooth Headphones",
    price: 99.99,
    category: "Electronics",
    inStock: true,
  },
  {
    id: 2,
    title: "Cotton Slim Fit T-Shirt",
    price: 24.5,
    category: "Fashion",
    inStock: true,
  },
  {
    id: 3,
    title: "Mechanical Gaming Keyboard",
    price: 149.0,
    category: "Electronics",
    inStock: false,
  },
  {
    id: 4,
    title: "Stainless Steel Water Bottle",
    price: 15.99,
    category: "Home & Kitchen",
    inStock: true,
  },
  {
    id: 5,
    title: "Leather Minimalist Wallet",
    price: 45.0,
    category: "Accessories",
    inStock: true,
  },
];

describe("useFilters", () => {
  it("starts with empty filters", () => {
    const { result } = renderHook(() =>
      useFilters<Product>({
        category: { type: "select", label: "Category" },
        inStock: { type: "boolean", label: "In Stock" },
      }),
    );
    expect(result.current.filters).toEqual({});
  });

  it("sets a filter", () => {
    const { result } = renderHook(() =>
      useFilters<Product>({
        category: { type: "select", label: "Category" },
      }),
    );
    act(() => result.current.setFilter("category", "Electronics"));
    expect(result.current.filters).toEqual({ category: "Electronics" });
  });

  it("filterFn returns only matching items", () => {
    const { result } = renderHook(() =>
      useFilters<Product>({
        category: { type: "select", label: "Category" },
      }),
    );
    act(() => result.current.setFilter("category", "Electronics"));
    const filtered = MOCK_PRODUCTS.filter(result.current.filterFn);
    expect(filtered.length).toBe(2);
    expect(filtered[0].category).toBe("Electronics");
    expect(filtered[1].category).toBe("Electronics");
  });

  it("resets filters", () => {
    const { result } = renderHook(() =>
      useFilters<Product>({
        category: { type: "select", label: "Category" },
      }),
    );
    act(() => result.current.setFilter("category", "Electronics"));
    act(() => result.current.resetFilters());
    expect(result.current.filters).toEqual({});
  });
});
