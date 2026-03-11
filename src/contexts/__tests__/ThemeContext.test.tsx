import { beforeEach, describe, expect, it,vi } from "vitest";
import { themeReducer } from "../Theme/ThemeReducer";
import { render, screen } from "@testing-library/react";
import { useTheme } from "../Theme/useTheme";
import { ThemeProvider } from "../Theme/ThemeProvider";
import userEvent from "@testing-library/user-event";

function TestConsumer() {
  const { theme, toggleTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <button onClick={toggleTheme}>Toggle</button>
      <button onClick={() => setTheme("light")}>Set Light</button>
      <button onClick={() => setTheme("dark")}>Set Dark</button>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

// ─── themeReducer ───────────────────────────────────────────────────────────

describe("themeReducer", () => {
  describe("TOGGLE_THEME", () => {
    it("toggles light to dark", () => {
      const result = themeReducer(
        { theme: "light" },
        { type: "TOGGLE_THEME" },
      );
      expect(result.theme).toBe("dark");
    });

    it("toggles dark to light", () => {
      const result = themeReducer(
        { theme: "dark" },
        { type: "TOGGLE_THEME" },
      );
      expect(result.theme).toBe("light");
    });
  });

  describe("SET_THEME", () => {
    it("sets theme to light", () => {
      const result = themeReducer(
        { theme: "dark" },
        { type: "SET_THEME", payload: "light" },
      );
      expect(result.theme).toBe("light");
    });

    it("sets theme to dark", () => {
      const result = themeReducer(
        { theme: "light" },
        { type: "SET_THEME", payload: "dark" },
      );
      expect(result.theme).toBe("dark");
    });
  });

  describe("unknown action", () => {
    it("returns current state for unknown action", () => {
      const state = { theme: "light" as const };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = themeReducer(state, { type: "UNKNOWN" } as any);
      expect(result).toBe(state); 
    });
  });
});

// ─── ThemeProvider ───────────────────────────────────────────────────────────

describe("ThemeProvider", () => {
  describe("initial state", () => {
    it("provides default light theme", () => {
      render(
        <ThemeProvider>
          <TestConsumer />
        </ThemeProvider>,
      );
      expect(screen.getByTestId("theme-value")).toHaveTextContent("light");
    });

    it("accepts custom initialTheme", () => {
      render(
        <ThemeProvider initialTheme="dark">
          <TestConsumer />
        </ThemeProvider>,
      );
      expect(screen.getByTestId("theme-value")).toHaveTextContent("dark");
    });

    it("reads initial theme from localStorage", () => {
      localStorage.setItem("orbit-theme", "dark");

      render(
        <ThemeProvider>
          <TestConsumer />
        </ThemeProvider>,
      );

      expect(screen.getByTestId("theme-value")).toHaveTextContent("dark");
    });
  });

  describe("toggleTheme", () => {
    it("toggles from light to dark", async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider>
          <TestConsumer />
        </ThemeProvider>,
      );

      expect(screen.getByTestId("theme-value")).toHaveTextContent("light");
      await user.click(screen.getByRole("button", { name: /toggle/i }));
      expect(screen.getByTestId("theme-value")).toHaveTextContent("dark");
    });

    it("toggles back from dark to light", async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider initialTheme="dark">
          <TestConsumer />
        </ThemeProvider>,
      );

      await user.click(screen.getByRole("button", { name: /toggle/i }));
      expect(screen.getByTestId("theme-value")).toHaveTextContent("light");
    });
  });

  describe("setTheme", () => {
    it("sets theme to dark directly", async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider>
          <TestConsumer />
        </ThemeProvider>,
      );

      await user.click(screen.getByRole("button", { name: /set dark/i }));
      expect(screen.getByTestId("theme-value")).toHaveTextContent("dark");
    });

    it("sets theme to light directly", async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider initialTheme="dark">
          <TestConsumer />
        </ThemeProvider>,
      );

      await user.click(screen.getByRole("button", { name: /set light/i }));
      expect(screen.getByTestId("theme-value")).toHaveTextContent("light");
    });

    it("saves theme changes to localStorage", async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider>
          <TestConsumer />
        </ThemeProvider>,
      );

      await user.click(screen.getByRole("button", { name: /set dark/i }));
      expect(localStorage.getItem("orbit-theme")).toBe("dark");
    });

    it("sets data-theme on documentElement", async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider>
          <TestConsumer />
        </ThemeProvider>,
      );

      expect(document.documentElement).toHaveAttribute("data-theme", "light");
      await user.click(screen.getByRole("button", { name: /set dark/i }));
      expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    });
  });
});

// ─── useTheme ────────────────────────────────────────────────────────────────

describe("useTheme", () => {
  it("throws when used outside ThemeProvider", () => {
    // suppress console.error for this test
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<TestConsumer />)).toThrow(
      "useTheme must be used within a ThemeProvider",
    );

    spy.mockRestore();
  });
});