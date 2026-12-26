"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useFocusInView } from "@/lib/useFocusInView";
import { useJumpLinks } from "@/lib/useJumpLinks";

/** The dialog and its form load the first time someone asks for a demo. */
const DemoDialog = dynamic(() => import("./DemoDialog"), { ssr: false });
const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

interface ShellState {
  /** Open the "Book a demo" dialog. `source` says which button was used. */
  openDemo: (source?: string) => void;
  openChat: () => void;
}

const Ctx = createContext<ShellState>({ openDemo: () => {}, openChat: () => {} });

export const useDemo = () => useContext(Ctx);

export default function DemoProvider({ children }: { children: ReactNode }) {
  const [demo, setDemo] = useState<{ open: boolean; source: string; mounted: boolean }>({
    open: false,
    source: "",
    mounted: false,
  });
  const [chat, setChat] = useState({ open: false, mounted: false });

  // The shell is on every page, so this is where in-page jump links and keyboard focus are looked after.
  useJumpLinks();
  useFocusInView();

  const openDemo = useCallback((source = "") => {
    setChat((c) => ({ ...c, open: false }));

    // The contact page has the same form in its first screen (id="demo").
    // Go to that one, in place of laying a second copy over it.
    const own = document.getElementById("demo");
    const field = own?.querySelector<HTMLElement>("form input:not([tabindex='-1']), form select");
    if (own && field) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      own.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
      field.focus({ preventScroll: true });
      return;
    }

    setDemo({ open: true, source, mounted: true });
  }, []);
  const closeDemo = useCallback(() => setDemo((d) => ({ ...d, open: false })), []);
  const openChat = useCallback(() => setChat({ open: true, mounted: true }), []);
  const closeChat = useCallback(() => setChat((c) => ({ ...c, open: false })), []);

  const value = useMemo(() => ({ openDemo, openChat }), [openDemo, openChat]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {demo.mounted ? <DemoDialog open={demo.open} source={demo.source} onClose={closeDemo} /> : null}
      {chat.mounted ? <ChatPanel open={chat.open} onClose={closeChat} /> : null}
    </Ctx.Provider>
  );
}
