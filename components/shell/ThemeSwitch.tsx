"use client";

import { useEffect, useSyncExternalStore } from "react";
import Icon from "@/components/ui/Icon";
import s from "./ThemeSwitch.module.css";

/**
 * Dark and light, as on the old site: the mode is data-theme on <html>, and
 * the choice is kept under the same "las-theme" key. A line of script in the
 * root layout applies a saved choice before the first paint; this component
 * only changes it.
 */
export type Theme = "dark" | "light";

const KEY = "las-theme";
/** The browser's own bar: the header's colour in each mode. */
const BAR: Record<Theme, string> = { dark: "#191C21", light: "#FFFFFF" };
const listeners = new Set<() => void>();

const read = (): Theme => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

function paintBar(theme: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[theme]);
}

function subscribe(onChange: () => void) {
  // Another tab changed the mode: follow it.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    const next: Theme = e.newValue === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    paintBar(next);
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Private windows may refuse storage: the mode still changes for this visit.
  }
  paintBar(theme);
  listeners.forEach((l) => l());
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "dark");
}

interface ThemeSwitchProps {
  /** icon: one button for the header. pair: both modes side by side, for the phone menu. */
  variant?: "icon" | "pair";
  className?: string;
}

export default function ThemeSwitch({ variant = "icon", className }: ThemeSwitchProps) {
  const theme = useTheme();

  useEffect(() => {
    paintBar(read());
  }, []);

  // Paper is white and browsers leave backgrounds off it, so the dark mode's
  // pale lettering would not show. A page printed from dark mode takes the
  // light set for the print and goes back to dark afterwards.
  useEffect(() => {
    if (variant !== "icon") return;
    let wasDark = false;
    const before = () => {
      wasDark = read() === "dark";
      if (wasDark) document.documentElement.setAttribute("data-theme", "light");
    };
    const after = () => {
      if (wasDark) document.documentElement.setAttribute("data-theme", "dark");
      wasDark = false;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, [variant]);

  if (variant === "pair") {
    return (
      <span className={className ? `${s.pair} ${className}` : s.pair} role="group" aria-label="Colour mode">
        <button
          type="button"
          className={s.option}
          data-mode="dark"
          aria-pressed={theme === "dark"}
          title="Dark mode"
          onClick={() => setTheme("dark")}
        >
          <Icon name="moon" size={20} />
          <span className="visually-hidden">Dark mode</span>
        </button>
        <button
          type="button"
          className={s.option}
          data-mode="light"
          aria-pressed={theme === "light"}
          title="Light mode"
          onClick={() => setTheme("light")}
        >
          <Icon name="sun" size={20} />
          <span className="visually-hidden">Light mode</span>
        </button>
      </span>
    );
  }

  // The picture is the mode the button leads to; the page decides which one
  // shows, so it is right before this component has run.
  return (
    <button
      type="button"
      className={className ? `${s.icon} ${className}` : s.icon}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Icon name="sun" size={22} className={s.toLight} />
      <Icon name="moon" size={22} className={s.toDark} />
    </button>
  );
}
