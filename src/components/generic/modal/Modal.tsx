import type React from "react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import styles from "../modal/Modal.module.css";

type ModalProps = {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
};

export function Modal({ children, isOpen, onClose }: ModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    if (isOpen) document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, isOpen]);

  if (!isOpen) return null;

  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot) return null;

  return createPortal(
    <div
      data-testid="modal-overlay"
      className={styles.overlay}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {/* it stops bubbling up when we click inside the modal */}
        <button
          aria-label="Close Modal"
          className={styles.closeButton}
          onClick={onClose}
        >
          X
        </button>
        {children}
      </div>
    </div>,
    modalRoot,
  );
}