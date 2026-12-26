"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

interface Apply {
  /** The role the application form is set to: a role id, or "" when none is chosen. */
  roleId: string;
  setRoleId: (id: string) => void;
  /**
   * Counts presses of "Apply for this role". The form watches it: on each
   * press it takes the role, comes into view and takes the keyboard focus.
   */
  asked: number;
  applyFor: (id: string) => void;
}

const ApplyContext = createContext<Apply | null>(null);

/**
 * Joins the roles board and the application form, which sit in different
 * sections of the page: pressing "Apply for this role" on the board sets the
 * role in the form.
 */
export function ApplyProvider({ children }: { children: ReactNode }) {
  const [roleId, setRoleId] = useState("");
  const [asked, setAsked] = useState(0);

  const applyFor = useCallback((id: string) => {
    setRoleId(id);
    setAsked((n) => n + 1);
  }, []);

  const value = useMemo(() => ({ roleId, setRoleId, asked, applyFor }), [roleId, asked, applyFor]);

  return <ApplyContext.Provider value={value}>{children}</ApplyContext.Provider>;
}

export function useApply(): Apply {
  const value = useContext(ApplyContext);
  if (!value) throw new Error("useApply must be used inside ApplyProvider");
  return value;
}
