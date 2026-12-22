"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import s from "./Form.module.scss";

interface FormDialogProps {
  open: boolean;
  onClose: () => void;
  kicker: string;
  title: string;
  subtitle?: ReactNode;
  /** Desktop-only side panel; switches the dialog to its wide layout. */
  aside?: ReactNode;
  /**
   * Lock page scrolling while open. Off when the caller already does it
   * (BookDemoContext locks and unlocks the body itself).
   */
  lockScroll?: boolean;
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal shell for the forms: a full-height sheet on phones (header, scrolling
 * body, footer that stays put) and a centred dialog from tablet up. Focus is
 * trapped, Escape and the scrim close it, and focus returns to the opener.
 *
 * Compose the content from DialogBody and DialogFooter, usually inside a
 * <form className={dialogFormClass}>.
 */
export default function FormDialog({ open, onClose, kicker, title, subtitle, aside, lockScroll = true, children }: FormDialogProps) {
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titlesRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || !mounted) return;
    const opener = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;

    // Desktop: straight into the first field. Touch: the heading, so the
    // keyboard does not cover the form before it has been seen.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const first = dialog?.querySelector<HTMLElement>("[data-autofocus]");
    (touch || !first ? titlesRef.current : first)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      // Pickers render in their own layer and manage Tab themselves.
      if ((e.target as HTMLElement | null)?.closest?.("[data-form-layer]")) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement as HTMLElement | null;
      if (!current || !dialog.contains(current)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && (current === first || current === titlesRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    if (lockScroll) document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      if (lockScroll) document.body.style.overflow = "";
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, mounted, lockScroll]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className={s.dialogRoot} data-lenis-prevent>
      <div className={s.dialogScrim} onClick={onClose} aria-hidden />
      <div
        ref={dialogRef}
        className={aside ? `${s.dialog} ${s.dialogWide}` : s.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {aside && <aside className={s.aside}>{aside}</aside>}
        <div className={s.dialogMain}>
          <header className={s.dialogHead}>
            <div ref={titlesRef} className={s.dialogTitles} tabIndex={-1}>
              <p className={s.kicker}>{kicker}</p>
              <h2 id={titleId} className={s.dialogTitle}>
                {title}
              </h2>
              {subtitle && <p className={s.dialogSub}>{subtitle}</p>}
            </div>
            <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close">
              <X aria-hidden />
            </button>
          </header>
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function DialogBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `${s.dialogBody} ${className}` : s.dialogBody}>{children}</div>;
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return <div className={s.dialogFoot}>{children}</div>;
}

export const dialogFormClass = s.dialogForm;
