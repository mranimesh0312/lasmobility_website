"use client";

import { useCallback, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import s from "./Walk.module.css";

interface NextStepProps {
  /** The name shared by the radio buttons in the list of steps. */
  group: string;
  steps: { id: string; title: string }[];
}

/**
 * "Next step". The radio buttons already work on their own; this adds the one
 * button that moves down the list, for a visitor who wants to read the rental
 * in order. It reads which step is checked from the page, so it stays right
 * whichever way the step was changed.
 */
export default function NextStep({ group, steps }: NextStepProps) {
  const [ready, setReady] = useState(false);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState("");

  const read = useCallback(() => {
    const checked = document.querySelector<HTMLInputElement>(`input[name="${group}"]:checked`);
    const i = steps.findIndex((step) => step.id === checked?.value);
    return i < 0 ? 0 : i;
  }, [group, steps]);

  useEffect(() => {
    setAt(read());
    setReady(true);
    const onChange = (e: Event) => {
      if ((e.target as HTMLInputElement | null)?.name === group) setAt(read());
    };
    document.addEventListener("change", onChange);
    return () => document.removeEventListener("change", onChange);
  }, [group, read]);

  const last = at === steps.length - 1;
  const next = steps[last ? 0 : at + 1];

  function go() {
    const radio = document.querySelector<HTMLInputElement>(`input[name="${group}"][value="${next.id}"]`);
    if (!radio) return;
    radio.checked = true;
    setAt(read());
    setSaid(`Now showing: ${next.title}.`);
  }

  return (
    <div className={s.next} data-ready={ready}>
      <Button variant="secondary" icon="arrow-right" block onClick={go}>
        {last ? `Start again: ${next.title}` : `Next: ${next.title}`}
      </Button>
      <p className="visually-hidden" role="status">
        {said}
      </p>
    </div>
  );
}
