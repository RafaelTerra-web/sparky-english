"use client";

import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { X } from "lucide-react";
import { localizeAttribute } from "@/lib/interface-language";

export function EltisSheet({ open, onClose, title, triggerRef, children }: {
  open: boolean;
  onClose: () => void;
  title: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const opener = triggerRef.current ?? document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [open, triggerRef]);

  return (
    <dialog
      className="eltis-sheet"
      aria-labelledby={titleId}
      aria-modal="true"
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left || event.clientX >= bounds.right ||
          event.clientY < bounds.top || event.clientY >= bounds.bottom
        ) {
          onClose();
        }
      }}
    >
      <div className="eltis-sheet-header">
        <span className="eltis-sheet-handle" aria-hidden="true" />
        <h2 id={titleId}>{title}</h2>
        <button ref={closeRef} type="button" aria-label={localizeAttribute("Fechar")} onClick={onClose}>
          <X size={21} aria-hidden="true" />
        </button>
      </div>
      <div className="eltis-sheet-body">{children}</div>
    </dialog>
  );
}
