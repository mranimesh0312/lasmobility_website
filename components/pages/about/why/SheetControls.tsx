"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";

/** Opens the browser's print dialog. The page's print styles leave only the sheet on the paper. */
export function PrintButton() {
  return (
    <Button variant="secondary" onClick={() => window.print()}>
      Print this list
    </Button>
  );
}

interface TickCountProps {
  /** The id of the list that holds the sheet's checkboxes. */
  listId: string;
  total: number;
  className?: string;
}

/**
 * How many boxes on the sheet are ticked. The boxes are plain checkboxes and
 * work on their own; this only listens to them and says the count, so the
 * line stays empty until scripts are running. Nothing is stored: the ticks
 * live in the open page and nowhere else.
 */
export function TickCount({ listId, total, className }: TickCountProps) {
  const [seen, setSeen] = useState<number | null>(null);

  useEffect(() => {
    const list = document.getElementById(listId);
    if (!list) return;
    const count = () => setSeen(list.querySelectorAll('input[type="checkbox"]:checked').length);
    count();
    list.addEventListener("change", count);
    // A browser can put ticks back when the page is shown again from its history.
    window.addEventListener("pageshow", count);
    return () => {
      list.removeEventListener("change", count);
      window.removeEventListener("pageshow", count);
    };
  }, [listId]);

  return (
    <p className={className} role="status">
      {seen === null ? null : (
        <>
          <span className="num">{seen}</span> of {total} seen
        </>
      )}
    </p>
  );
}
