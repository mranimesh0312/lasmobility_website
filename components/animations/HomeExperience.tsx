"use client";

import dynamic from "next/dynamic";
import HeroCopy from "./HeroCopy";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDeviceQuality } from "@/hooks/useDeviceQuality";
import styles from "./ScrollStory.module.scss";

// Start fetching the story and the 3D code as soon as this file runs in the
// browser. Left to the components, each download only begins after the one
// before it has been parsed, which put seconds between the page and the scene.
if (typeof window !== "undefined") {
  const cinematic = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
  void (cinematic ? import("./ScrollStory") : import("./StoryStatic"));
  void import("@/components/three/SceneCanvas");
  void import("@/components/three/StoryScene");
}

const ScrollStory = dynamic(() => import("./ScrollStory"), { ssr: false, loading: () => <StageShell /> });
const StoryStatic = dynamic(() => import("./StoryStatic"), { ssr: false, loading: () => <StageShell /> });

/**
 * Server-rendered first paint: the hero copy on the dark stage, no WebGL yet.
 * The 3D scene fades in over it when its shaders are ready.
 */
function StageShell() {
  return (
    <section className={`${styles.story} ${styles.shell} theme-dark-scope`} aria-label="LAS Mobility platform story">
      <div className={styles.stage}>
        <div className={styles.scrim} aria-hidden="true" />
        <header className={`${styles.panel} ${styles.hero}`}>
          <HeroCopy />
        </header>
      </div>
    </section>
  );
}

/**
 * The animated 3D platform story. It lives on its own page (/experience),
 * opened from the home hero, so the home page carries no WebGL at all.
 *
 * Chooses the story for the device: the pinned cinematic WebGL story on
 * large fine-pointer screens with motion allowed (and a usable GPU), the
 * static story everywhere else.
 */
export default function HomeExperience() {
  const desktop = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  const reduced = useReducedMotion();
  const caps = useDeviceQuality();
  const decided = desktop !== null && caps.webgl !== null;
  const cinematic = decided && desktop && !reduced && caps.webgl === true && caps.tier !== "low";

  if (!decided) return <StageShell />;
  return cinematic ? <ScrollStory /> : <StoryStatic webgl={caps.webgl === true} />;
}
