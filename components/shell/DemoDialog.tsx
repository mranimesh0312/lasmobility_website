"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import DemoForm from "./DemoForm";
import s from "./DemoDialog.module.css";

interface DemoDialogProps {
  open: boolean;
  source: string;
  onClose: () => void;
  /** The control that opened the dialog, where the browser did not note it itself. */
  returnTo?: RefObject<HTMLElement | null>;
}

export default function DemoDialog({ open, source, onClose, returnTo }: DemoDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  /* A new form each time the dialog opens, so an old success message or
     error does not greet the next visit. */
  const [round, setRound] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setRound((n) => n + 1);
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      data-tone="white"
      aria-labelledby="demo-dialog-title"
      onClose={() => {
        onClose();
        // The browser has already put focus back where it was. If that is nowhere (the page itself),
        // hand it to the control that opened the dialog, when that control is still on screen.
        const el = returnTo?.current;
        const lost = !document.activeElement || document.activeElement === document.body;
        if (lost && el && el.isConnected && el.getClientRects().length > 0) el.focus({ preventScroll: true });
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className={s.sheet}>
        <div className={s.head}>
          <h2 id="demo-dialog-title">Book a demo</h2>
          <button type="button" className={s.close} onClick={onClose}>
            <Icon name="close" size={22} />
            <span className="visually-hidden">Close</span>
          </button>
        </div>
        <p className={s.sub}>
          Four fields, then we call or email you back. Prefer to talk now? Call{" "}
          <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>.
        </p>
        <DemoForm key={round} source={source} idPrefix="dlg" />
      </div>
    </dialog>
  );
}
