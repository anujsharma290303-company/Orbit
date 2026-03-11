import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageBar } from "../LanguageBar/LanguageBar";

const mockLanguages = [
  { name: "TypeScript", percentage: 60, color: "#3178c6" },
  { name: "JavaScript", percentage: 25, color: "#f1e05a" },
  { name: "CSS", percentage: 15, color: "#563d7c" },
];

describe("Language Bar", () => {
  it("renders a segment for each language", () => {
    render(<LanguageBar languages={mockLanguages} />);
    const segments = screen.getAllByTestId("language-segment");
    expect(segments).toHaveLength(3);
  });

  it("shows each language name and percentage", () => {
    render(<LanguageBar languages={mockLanguages} />);
    expect(screen.getAllByText("TypeScript")).toHaveLength(2);
    expect(screen.getAllByText("JavaScript")).toHaveLength(2);
    expect(screen.getAllByText("CSS")).toHaveLength(2);
    expect(screen.getAllByText("60%")).toHaveLength(2);
    expect(screen.getAllByText("25%")).toHaveLength(2);
    expect(screen.getAllByText("15%")).toHaveLength(2);
  });
  it("segment width reflects percentage and language color", () => {
    render(<LanguageBar languages={mockLanguages} />);
    const segments = screen.getAllByTestId("language-segment");
    expect(segments[0]).toHaveStyle({ width: "60%" });
    expect(segments[1]).toHaveStyle({ width: "25%" });
    expect(segments[2]).toHaveStyle({ width: "15%" });
    expect(segments[0]).toHaveStyle({ backgroundColor: "#3178c6" });
    expect(segments[1]).toHaveStyle({ backgroundColor: "#f1e05a" });
    expect(segments[2]).toHaveStyle({ backgroundColor: "#563d7c" });
  });
  it("Renders nothing when languages array is empty", () => {
    render(<LanguageBar languages={[]} />);
    const segments = screen.queryAllByTestId("language-segment");
    expect(segments).toHaveLength(0);
  });
});
