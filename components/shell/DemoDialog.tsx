"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import DemoForm from "./DemoForm";
import s from "./DemoDialog.module.css";

interface DemoDialogProps {
  open: boolean;
  source: string;
  onClose: () => void;
}

export default function DemoDialog({ open, source, onClose }: DemoDialogProps) {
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
      onClose={onClose}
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
          Four fields. We reply within one business day. Prefer to talk now? Call{" "}
          <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>.
        </p>
        <DemoForm key={round} source={source} idPrefix="dlg" />
      </div>
    </dialog>
  );
}
