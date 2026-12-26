"use client";

import { useEffect } from "react";
import HomeExperience from "@/components/animations/HomeExperience";
import { useDemo } from "@/components/shell/DemoContext";
import { BookDemoProvider, useBookDemo } from "@/context/BookDemoContext";
import Scope from "./Scope";
import compat from "./Compat.module.css";
import own from "./Runner.module.css";

/**
 * Fetches the heavy parts before the tour is shown: the story for this kind
 * of screen, the canvas and the scene (three.js comes with them). The old
 * code asks for the same files itself as it starts; asked for here, they are
 * in hand by then, and the loading line can say so.
 */
export function prepare() {
  const cinematic =
    window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return Promise.all([
    cinematic ? import("@/components/animations/ScrollStory") : import("@/components/animations/StoryStatic"),
    import("@/components/three/SceneCanvas"),
    import("@/components/three/StoryScene"),
  ]);
}

/**
 * The story's last panel has a "Book a demo" button that calls the old
 * site's dialog. That dialog is not on this site: the request is passed to
 * the new one, and the old state is closed again at once (it locks the page
 * scroll while open).
 */
function DemoBridge() {
  const { isOpen, source, close } = useBookDemo();
  const { openDemo } = useDemo();
  useEffect(() => {
    if (!isOpen) return;
    close();
    openDemo(source || "3D tour");
  }, [isOpen, source, close, openDemo]);
  return null;
}

/** The platform story in 3D, as it ran on the old site, inside the new shell. */
export default function PlatformRunner() {
  return (
    <BookDemoProvider>
      <Scope label="3D tour of the platform" className={own.platform}>
        <DemoBridge />
        <HomeExperience />
        {/* Where the story's "Skip intro" lands: see .end. */}
        <div className={compat.end} aria-hidden="true" />
      </Scope>
    </BookDemoProvider>
  );
}
