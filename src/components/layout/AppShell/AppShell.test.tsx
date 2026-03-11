import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "../../../contexts/Theme/ThemeProvider";
import { AppShell } from "./AppShell";

type TestWrapperProps = {
  initialPath?: string;
};

function renderWithRoutes({ initialPath = "/" }: TestWrapperProps = {}) {
  return render(
    <ThemeProvider initialTheme="light">
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<h1>Home Content</h1>} />
            <Route path="/hn" element={<h1>HN Content</h1>} />
            <Route path="/favourites" element={<h1>Favourites Content</h1>} />
            <Route path="/settings" element={<h1>Settings Content</h1>} />
            <Route path="/search" element={<h1>Search Content</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe("AppShell", () => {
  describe("rendering", () => {
    it("renders logo, nav links, theme toggle, and route content", () => {
      renderWithRoutes({ initialPath: "/" });

      expect(screen.getByText("Orbit")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "HN" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Favourites" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Settings" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /switch to dark theme/i })).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "Home Content" })).toBeInTheDocument();
    });
  });

  describe("navigation", () => {
    it("marks Home as active on root route", () => {
      renderWithRoutes({ initialPath: "/" });

      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(screen.getByRole("link", { name: "HN" })).not.toHaveAttribute("aria-current");
    });

    it("does not mark Home active on non-root routes when end is true", () => {
      renderWithRoutes({ initialPath: "/hn" });

      expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
      expect(screen.getByRole("link", { name: "HN" })).toHaveAttribute("aria-current", "page");
    });
  });

  describe("theme toggle", () => {
    it("toggles theme button label when clicked", async () => {
      const user = userEvent.setup();
      renderWithRoutes({ initialPath: "/" });

      const toggle = screen.getByRole("button", { name: /switch to dark theme/i });
      await user.click(toggle);

      expect(screen.getByRole("button", { name: /switch to light theme/i })).toBeInTheDocument();
    });
  });

  describe("outlet", () => {
    it("renders nested route content through Outlet", () => {
      renderWithRoutes({ initialPath: "/settings" });

      expect(screen.getByRole("heading", { name: "Settings Content" })).toBeInTheDocument();
    });
  });
});