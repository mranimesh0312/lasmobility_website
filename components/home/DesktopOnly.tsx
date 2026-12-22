"use client";

import type { ReactNode } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Mounts its children on wide screens only (nothing is rendered on phones). */
export default function DesktopOnly({ children }: { children: ReactNode }) {
  return useMediaQuery("(min-width: 992px)") === true ? <>{children}</> : null;
}
