"use client";

import { useEffect, useRef } from "react";
import HeroCopy from "./HeroCopy";
import HeroReel from "./HeroReel";
import styles from "./ScrollStory.module.scss";

/**
 * The home hero: the fleet film, full bleed, under the headline. No WebGL and
 * no scroll pinning; the animated 3D story is a page of its own, opened from
 * the hero's "Explore in 3D" action.
 */
export default function FilmHero() {
  const root = useRef<HTMLElement>(null);

  // While the dark film is under the header, ask the header for its dark tone
  // in either site theme (a light bar on the film looks broken).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;
    const update = () => {
      const headerH = document.getElementById("site-header")?.offsetHeight ?? 0;
      if (el.getBoundingClientRect().bottom > headerH) html.dataset.headerTone = "dark";
      else delete html.dataset.headerTone;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      delete html.dataset.headerTone;
    };
  }, []);

  return (
    <section ref={root} className={`${styles.story} ${styles.shell} ${styles.filmHero} theme-dark-scope`} aria-label="LAS Mobility">
      <div className={styles.stage}>
        <div className={styles.heroFilm} aria-hidden="true">
          <HeroReel className={styles.heroFilmMedia} />
        </div>
        <header className={`${styles.panel} ${styles.hero}`}>
          <div className={styles.heroCopyWrap}>
            <HeroCopy experienceLink />
          </div>
        </header>
      </div>
    </section>
  );
}
