"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { useT } from "@/i18n/language-provider";

export function isEscapeKey(event: { key: string }): boolean {
  return event.key === "Escape" || event.key === "Esc";
}

type ModalProps = {
  children: React.ReactNode;
  title?: string;
  onClose?: () => void;
};

export function Modal({ children, title = "Record details", onClose }: ModalProps) {
  const router = useRouter();
  const t = useT();
  const dialogRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => {
    if (onClose) {
      onClose();
    } else {
      router.back();
    }
  }, [onClose, router]);

  useEffect(() => {
    // Move focus inside the modal dialog on mount
    dialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (isEscapeKey(event)) {
        handleClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.65)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-(--border) p-6 outline-none my-8"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-(--border)">
          <h2 id="modal-title" className="text-xl font-bold truncate pr-4">
            {title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t("Close dialog")}
            className="modal-close"
          >
            <Icon name="close" size={22} />
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}
