import { render, screen } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import userEvent from "@testing-library/user-event";
import { SearchBar } from "./SearchBar";
import { act } from "@testing-library/react";

describe("SearchBar", () => {
  // ─── Rendering ───────────────────────────────────────────────────

  describe("rendering", () => {
    test("mounts without crashing and renders an input", () => {
      render(<SearchBar onChange={vi.fn()} />);
      const input = screen.getByRole("textbox");
      expect(input).toBeInTheDocument();
    });

    test("renders with the correct placeholder text", () => {
      render(
        <SearchBar placeholder="Search repositories..." onChange={vi.fn()} />,
      );
      const input = screen.getByPlaceholderText("Search repositories...");
      expect(input).toBeInTheDocument();
    });

    test("does not show clear button when input is empty", () => {
      render(<SearchBar onChange={vi.fn()} />);
      const clearButton = screen.queryByRole("button", { name: /clear/i });
      expect(clearButton).not.toBeInTheDocument();
    });

    test("shows clear button when input has a value", async () => {
      const user = userEvent.setup();
      render(<SearchBar onChange={vi.fn()} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "react");
      const clearButton = screen.getByRole("button", { name: /clear/i });
      expect(clearButton).toBeInTheDocument();
    });
  });

  // ─── Debounce Behaviour ───────────────────────────────────────────

  describe("debounce behaviour", () => {
    beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
    afterEach(() => vi.useRealTimers());

    test("does not call onChange immediately while typing", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const handleChange = vi.fn();
      render(<SearchBar onChange={handleChange} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "react");
      expect(handleChange).not.toHaveBeenCalled();
    });

    test("calls onChange with debounced value after 300ms", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const handleChange = vi.fn();
      render(<SearchBar onChange={handleChange} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "react");
      expect(handleChange).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(300));
      expect(handleChange).toHaveBeenCalledTimes(1);
      expect(handleChange).toHaveBeenCalledWith("react");
    });

    test("resets debounce timer when user keeps typing", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const handleChange = vi.fn();
      render(<SearchBar onChange={handleChange} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "re");
      act(() => vi.advanceTimersByTime(200));
      await user.type(input, "act");
      act(() => vi.advanceTimersByTime(300));
      expect(handleChange).toHaveBeenCalledTimes(1);
      expect(handleChange).toHaveBeenCalledWith("react");
    });
  });

  // ─── Clear Button ─────────────────────────────────────────────────

  describe("clear button", () => {
    test("clears the input when clear button is clicked", async () => {
      const user = userEvent.setup();
      render(<SearchBar onChange={vi.fn()} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "react");
      const clearButton = screen.getByRole("button", { name: /clear/i });
      await user.click(clearButton);
      expect(input).toHaveValue("");
    });

    test("hides the clear button after clearing", async () => {
      const user = userEvent.setup();
      render(<SearchBar onChange={vi.fn()} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "react");
      const clearButton = screen.getByRole("button", { name: /clear/i });
      await user.click(clearButton);
      expect(
        screen.queryByRole("button", { name: /clear/i }),
      ).not.toBeInTheDocument();
    });
  });

  // ─── Keyboard Behaviour ───────────────────────────────────────────

  describe("keyboard behaviour", () => {
    test("calls onSubmit with current value when Enter is pressed", async () => {
      const user = userEvent.setup();
      const handleSubmit = vi.fn();
      render(<SearchBar onChange={vi.fn()} onSubmit={handleSubmit} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "react");
      await user.keyboard("{Enter}");
      expect(handleSubmit).toHaveBeenCalledWith("react");
    });

    test("clears the input when Escape is pressed", async () => {
      const user = userEvent.setup();
      render(<SearchBar onChange={vi.fn()} />);
      const input = screen.getByRole("textbox");
      await user.type(input, "react");
      await user.keyboard("{Escape}");
      expect(input).toHaveValue("");
    });
  });
});
