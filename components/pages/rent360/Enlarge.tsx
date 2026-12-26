"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import screens from "./screens/screens.module.css";
import e from "./Enlarge.module.css";

interface EnlargeProps {
  /** What the dialog is called: the step and the product page. */
  title: string;
  /** What to notice on the screen. Shown under it, here and in the dialog. */
  caption: ReactNode;
  /** The drawn screen. It arrives already rendered, so it shows without scripts. */
  children: ReactNode;
}

/**
 * A product screen with its caption and a "View larger" button.
 *
 * The screen in the page is always whole, scaled to the column. The button
 * opens the same screen in a dialog: as wide as the window allows on a large
 * screen, and on a phone as one readable column, the way the product itself
 * lays the page out on a phone.
 */
export default function Enlarge({ title, caption, children }: EnlargeProps) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolls, setScrolls] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => setReady(true), []);

  /* Where the screen is taller than the dialog (a phone), the part that
     scrolls takes keyboard focus, so arrow keys can move it. */
  useEffect(() => {
    const d = dialog.current;
    if (!open || !d) return;
    if (!d.open) d.showModal();
    const b = body.current;
    setScrolls(b ? b.scrollHeight > b.clientHeight + 1 : false);
  }, [open]);

  /* Closing the dialog hands focus back to the button that opened it: the
     browser remembers it. The dialog is then taken out of the page. */
  const close = () => dialog.current?.close();

  return (
    <figure className={e.figure}>
      <div className={e.frame}>{children}</div>
      <figcaption className={e.caption}>
        <span className="tag">Example data</span> {caption}
      </figcaption>
      <div className={e.more} data-ready={ready}>
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)} aria-haspopup="dialog">
          View larger<span className="visually-hidden">: {title}</span>
        </Button>
      </div>

      {open
        ? createPortal(
            <dialog
              ref={dialog}
              className={e.dialog}
              data-tone="white"
              aria-label={title}
              onClose={() => setOpen(false)}
              onClick={(ev) => {
                if (ev.target === dialog.current) close();
              }}
            >
              <div className={e.bar}>
                <p className={e.title}>{title}</p>
                <button type="button" className={e.close} onClick={close}>
                  <Icon name="close" size={22} />
                  <span className="visually-hidden">Close</span>
                </button>
              </div>
              <div
                ref={body}
                className={`${e.body} ${screens.host}`}
                role="group"
                aria-label="The screen"
                tabIndex={scrolls ? 0 : undefined}
              >
                {children}
              </div>
              <p className={e.foot}>
                <span className="tag">Example data</span> {caption}
              </p>
            </dialog>,
            document.body
          )
        : null}
    </figure>
  );
}
