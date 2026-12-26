"use client";

import { useEffect, useId, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import s from "./Assistant.module.css";

type State = "draft" | "cancelled" | "pressed";

/**
 * The assistant's draft ticket card with its two real choices. On this page
 * neither press creates anything: the card shows that in the product the
 * ticket exists only after a person presses "Create ticket".
 */
export default function DraftTicket({ subject }: { subject: string }) {
  const id = useId();
  const [state, setState] = useState<State>("draft");
  const cardRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  /* Focus follows a press, never the first paint. */
  const pressed = useRef(false);

  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    (state === "draft" ? cardRef.current : resultRef.current)?.focus();
  }, [state]);

  function go(next: State) {
    pressed.current = true;
    setState(next);
  }

  return (
    <div className={s.draftSlot}>
      {state === "draft" ? (
        <div className={s.draft} ref={cardRef} tabIndex={-1} role="group" aria-labelledby={`${id}-title`}>
          <p className={s.draftTitle} id={`${id}-title`}>
            Draft ticket — not created yet
          </p>
          <dl className={s.draftFields}>
            <div>
              <dt>Subject</dt>
              <dd>{subject}</dd>
            </div>
            <div>
              <dt>Module</dt>
              <dd>fuel</dd>
            </div>
            <div>
              <dt>Priority</dt>
              <dd>medium</dd>
            </div>
            <div>
              <dt>Description</dt>
              <dd>{subject}</dd>
            </div>
          </dl>
          <div className={s.draftActions}>
            <Button variant="secondary" size="sm" onClick={() => go("cancelled")}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => go("pressed")}>
              Create ticket
            </Button>
          </div>
        </div>
      ) : (
        <div className={s.result} ref={resultRef} tabIndex={-1} role="status">
          {state === "cancelled" ? (
            <p>
              <strong>Draft cancelled.</strong> No ticket was created. The assistant had written nothing down.
            </p>
          ) : (
            <p>
              <strong>That press is what creates the ticket.</strong> In the product it is raised only now, by you, the same way as a ticket
              you type by hand. On this page nothing was created.
            </p>
          )}
          <Button variant="quiet" size="sm" onClick={() => go("draft")}>
            Show the draft again
          </Button>
        </div>
      )}
    </div>
  );
}
