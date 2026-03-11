import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useSort } from "../useSort";
const MOCK_PRODUCTS = [
  {
    id: 1,
    title: "Wireless Bluetooth Headphones",
    price: 99.99,
    category: "Electronics",
    description: "High-quality sound with noise cancellation.",
    rating: { rate: 4.5, count: 120 },
    image: "https://via.placeholder.com/150",
    inStock: true,
    quantity: 15,
  },
  {
    id: 2,
    title: "Cotton Slim Fit T-Shirt",
    price: 24.5,
    category: "Fashion",
    description: "Comfortable everyday wear in various colors.",
    rating: { rate: 4.1, count: 250 },
    image: "https://via.placeholder.com/150",
    inStock: true,
    quantity: 50,
  },
  {
    id: 3,
    title: "Mechanical Gaming Keyboard",
    price: 149.0,
    category: "Electronics",
    description: "RGB lighting with tactile switches.",
    rating: { rate: 4.8, count: 85 },
    image: "https://via.placeholder.com/150",
    inStock: false,
    quantity: 0,
  },
  {
    id: 4,
    title: "Stainless Steel Water Bottle",
    price: 15.99,
    category: "Home & Kitchen",
    description: "Vacuum insulated, stays cold for 24 hours.",
    rating: { rate: 3.9, count: 410 },
    image: "https://via.placeholder.com/150",
    inStock: true,
    quantity: 100,
  },
  {
    id: 5,
    title: "Leather Minimalist Wallet",
    price: 45.0,
    category: "Accessories",
    description: "Slim design with RFID blocking.",
    rating: { rate: 4.7, count: 62 },
    image: "https://via.placeholder.com/150",
    inStock: true,
    quantity: 5,
  },
];
describe("useSort", () => {
  it("returns data unsorted initially", () => {
    const { result } = renderHook(() => useSort(MOCK_PRODUCTS));
    expect(result.current.sortKey).toBe(null);
    expect(result.current.sortedData).toEqual(MOCK_PRODUCTS);
  });
  it("sorts ascending on first toggleSort call", () => {
    const { result } = renderHook(() => useSort(MOCK_PRODUCTS));
    act(() => result.current.toggleSort("price"));
    expect(result.current.sortKey).toBe("price");
    expect(result.current.sortDirection).toBe("asc");
    expect(result.current.sortedData[0].price).toBe(15.99);
  });
  it("sorts descending on second toggleSort call", () => {
    const { result } = renderHook(() => useSort(MOCK_PRODUCTS));
    act(() => result.current.toggleSort("price"));
    act(() => result.current.toggleSort("price"));
    expect(result.current.sortKey).toBe("price");
    expect(result.current.sortDirection).toBe("desc");
    expect(result.current.sortedData[0].price).toBe(149.0);
  });

  it("sorts ascending on first toggleSort call", () => {
    const { result } = renderHook(() => useSort(MOCK_PRODUCTS));
    act(() => result.current.toggleSort("title"));
    expect(result.current.sortKey).toBe("title");
    expect(result.current.sortDirection).toBe("asc");
    expect(result.current.sortedData[0].title).toBe("Cotton Slim Fit T-Shirt");
  });

  it("sorts descending on second toggleSort call", () => {
    const { result } = renderHook(() => useSort(MOCK_PRODUCTS));
    act(() => result.current.toggleSort("title"));
    act(() => result.current.toggleSort("title"));
    expect(result.current.sortKey).toBe("title");
    expect(result.current.sortDirection).toBe("desc");
    expect(result.current.sortedData[0].title).toBe(
      "Wireless Bluetooth Headphones",
    );
  });
  it("resets direction to asc when switching sort key", () => {
    const { result } = renderHook(() => useSort(MOCK_PRODUCTS));
    act(() => result.current.toggleSort("price")); // asc
    act(() => result.current.toggleSort("price")); // desc
    act(() => result.current.toggleSort("title")); // switches key → should reset
    expect(result.current.sortKey).toBe("title");
    expect(result.current.sortDirection).toBe("asc");
  });
});
