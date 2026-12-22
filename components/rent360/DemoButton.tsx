"use client";

import type { ReactNode } from "react";
import { useBookDemo } from "@/context/BookDemoContext";

/** Opens the site's book-a-demo dialog, tagged with where it was pressed. */
export default function DemoButton({ source, className, children }: { source: string; className?: string; children: ReactNode }) {
  const { open } = useBookDemo();
  return (
    <button type="button" className={className} onClick={() => open(source)}>
      {children}
    </button>
  );
}
