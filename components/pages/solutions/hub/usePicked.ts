"use client";

import { useSyncExternalStore } from "react";
import { PROBLEMS } from "@/data/site";

const IDS = new Set(PROBLEMS.map((p) => p.id));

/** The problem named in the address (`/solutions#fuel-cost`), or "" when there is none. */
function read(): string {
  const id = window.location.hash.slice(1);
  return IDS.has(id) ? id : "";
}

const listeners = new Set<() => void>();
const timers = new Set<number>();

function tell() {
  listeners.forEach((listener) => listener());
}

/** Called by a jump link on this page, straight after it has changed the address. */
export function addressChanged() {
  tell();
}

/**
 * A link in the site menu changes the address through the router, which
 * fires neither `hashchange` nor `popstate`. Where the browser reports every
 * change of history entry that is used; elsewhere the address is read again
 * a few times after any click.
 */
function afterClick() {
  for (const wait of [0, 150, 400, 900, 1800, 3200]) {
    const t = window.setTimeout(() => {
      timers.delete(t);
      tell();
    }, wait);
    timers.add(t);
  }
}

/**
 * The router changes the address while React is committing a page. Telling
 * React about it at that moment is not allowed, so the news waits a tick.
 */
function entryChanged() {
  const t = window.setTimeout(() => {
    timers.delete(t);
    tell();
  }, 0);
  timers.add(t);
}

type EntryWatcher = { addEventListener(type: string, on: () => void): void; removeEventListener(type: string, on: () => void): void };

function entries(): EntryWatcher | undefined {
  return (window as unknown as { navigation?: EntryWatcher }).navigation;
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("hashchange", tell);
    window.addEventListener("popstate", tell);
    document.addEventListener("click", afterClick);
    entries()?.addEventListener("currententrychange", entryChanged);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("hashchange", tell);
      window.removeEventListener("popstate", tell);
      document.removeEventListener("click", afterClick);
      entries()?.removeEventListener("currententrychange", entryChanged);
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    }
  };
}

/** Which of the five problems the visitor picked. Empty on the server and until one is picked. */
export function usePicked(): string {
  return useSyncExternalStore(subscribe, read, () => "");
}
