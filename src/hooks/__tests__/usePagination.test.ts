import { describe, expect, it } from "vitest";
import { usePagination } from "../usePagination";
import { act, renderHook } from "@testing-library/react";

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

describe("usePagination", () => {
  it("expecting first page", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    expect(result.current.pageData.length).toBe(2);
    expect(result.current.pageData[0].id).toBe(1);
    expect(result.current.pageData[1].id).toBe(2);
  });
  it("expecting total pages", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    expect(result.current.totalPages).toBe(3);
  });
  it("expecting next page", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    act(() => result.current.nextPage());
    expect(result.current.currentPage).toBe(2);
    expect(result.current.pageData[0].id).toBe(3);
    expect(result.current.pageData[1].id).toBe(4);
  });
  it("expecting previous page", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    act(() => result.current.prevPage());
    expect(result.current.currentPage).toBe(1);
    expect(result.current.pageData[0].id).toBe(1);
    expect(result.current.pageData[1].id).toBe(2);
  });
  it("goes to a specific page", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    act(() => result.current.goToPage(3));
    expect(result.current.currentPage).toBe(3);
    expect(result.current.pageData.length).toBe(1);
    expect(result.current.pageData[0].id).toBe(5);
  });
  it("goes to previous page", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    act(() => result.current.nextPage());
    act(() => result.current.prevPage());
    expect(result.current.currentPage).toBe(1);
  });
  it("hasNext is false on last page", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    act(() => result.current.nextPage());
    act(() => result.current.nextPage());
    expect(result.current.hasNext).toBe(false);
  });
  it("hasPrev is false on first page", () => {
    const { result } = renderHook(() =>
      usePagination({ data: MOCK_PRODUCTS, pageSize: 2 }),
    );
    expect(result.current.hasPrev).toBe(false);
  });
});