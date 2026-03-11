import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./Skeleton";
import styles from "./Skeleton.module.css";

describe("Skeleton", () => {
  it("renders without crashing", () => {
    render(<Skeleton width="200px" height="16px" />);
    const el = screen.getByRole("presentation", { hidden: true });
    expect(el).toBeInTheDocument();
  });

  it("applies the shimmer CSS class", () => {
    render(<Skeleton width="200px" height="16px" />);
    const el = screen.getByRole("presentation", { hidden: true });

    // Important: use CSS module reference
    expect(el).toHaveClass(styles.shimmer);
  });

  it("is hidden from screen readers using aria-hidden", () => {
    render(<Skeleton width="200px" height="16px" />);
    const el = screen.getByRole("presentation", { hidden: true });

    expect(el).toHaveAttribute("aria-hidden", "true");
  });

  it("applies width and height correctly when passed as strings", () => {
    render(<Skeleton width="200px" height="16px" />);
    const el = screen.getByRole("presentation", { hidden: true });

    expect(el).toHaveStyle({
      width: "200px",
      height: "16px",
    });
  });

  it("applies width and height correctly when passed as numbers", () => {
    render(<Skeleton width={200} height={16} />);
    const el = screen.getByRole("presentation", { hidden: true });

    expect(el).toHaveStyle({
      width: "200px",
      height: "16px",
    });
  });

  it("applies borderRadius when provided", () => {
    render(
      <Skeleton
        width={200}
        height={16}
        borderRadius="10px"
      />
    );

    const el = screen.getByRole("presentation", { hidden: true });

    expect(el).toHaveStyle({
      width: "200px",
      height: "16px",
      borderRadius: "10px",
    });
  });
});