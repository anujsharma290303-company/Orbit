import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Modal } from "../modal/Modal";
import userEvent from "@testing-library/user-event";

let modalRoot: HTMLDivElement;

describe("Modal", () => {
  beforeEach(() => {
    modalRoot = document.createElement("div");
    modalRoot.setAttribute("id", "modal-root");
    document.body.appendChild(modalRoot);
  });

  afterEach(() => {
    document.body.removeChild(modalRoot);
  });

  describe("visibility", () => {
    it("renders children when isOpen is true", () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()}>
          <p>Modal Content</p>
        </Modal>,
      );
      expect(screen.getByText("Modal Content")).toBeInTheDocument();
    });

    it("doesnt render children when isOpen is false", () => {
      render(
        <Modal isOpen={false} onClose={vi.fn()}>
          <p>Modal Content</p>
        </Modal>,
      );
      expect(screen.queryByText("Modal Content")).not.toBeInTheDocument();
    });

    it("calls onClose when Escape key is pressed", async () => {
      const user = userEvent.setup();
      const handleClose = vi.fn();

      render(
        <Modal isOpen={true} onClose={handleClose}>
          <p>Modal Content</p>
        </Modal>,
      );

      await user.keyboard("{Escape}");
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when Overlay is clicked", async () => {
      const user = userEvent.setup();
      const handleClose = vi.fn();

      render(
        <Modal isOpen={true} onClose={handleClose}>
          <p>Modal Content</p>
        </Modal>,
      );

      const overlay = screen.getByTestId("modal-overlay");
      await user.click(overlay);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when Close button is clicked", async () => {
      const user = userEvent.setup();
      const handleClose = vi.fn();

      render(
        <Modal isOpen={true} onClose={handleClose}>
          <p>Modal Content</p>
        </Modal>,
      );

      const closeButton = screen.getByRole("button", { name: /close/i });
      await user.click(closeButton);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("has role='dialog' and aria-modal='true'", () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()}>
          <p>Modal Content</p>
        </Modal>,
      );
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("role", "dialog");
      expect(dialog).toHaveAttribute("aria-modal", "true");
    });

    it("renders inside modalRoot via portal, not in render container", () => {
      const { container } = render(
        <Modal isOpen={true} onClose={vi.fn()}>
          <p>Modal content</p>
        </Modal>,
      );

      // screen queries whole document including portal
      expect(screen.getByText("Modal content")).toBeInTheDocument();

      // container only has what React rendered directly (not the portal)
      expect(container.querySelector("p")).not.toBeInTheDocument();
    });
  });
});