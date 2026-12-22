"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import { RENT360 } from "@/data/rent360";
import styles from "./Rent360.module.scss";

/**
 * The Rent360 product film. Shows the poster until asked to play, so the
 * page never downloads video a visitor did not ask for; phones get the
 * 720p file.
 */
export default function Rent360Film({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  const [src, setSrc] = useState<string | null>(null);
  const { film } = RENT360;

  return (
    <div className={`${styles.film} ${className}`}>
      {src ? (
        <video className={styles.filmVideo} src={src} poster={film.poster} controls autoPlay playsInline preload="auto">
          <track kind="captions" src={film.captions} srcLang="en" label="English" />
        </video>
      ) : (
        <button
          type="button"
          className={styles.filmPoster}
          onClick={() => setSrc(window.innerWidth < 900 ? film.sd : film.hd)}
          aria-label={`Play the Rent360 film, ${film.length}`}
        >
          <Image src={film.poster} alt="" fill priority={priority} sizes="(min-width: 1200px) 1100px, 100vw" />
          <span className={styles.filmShade} aria-hidden="true" />
          <span className={styles.filmPlay} aria-hidden="true">
            <Play size={22} fill="currentColor" />
          </span>
          <span className={styles.filmMeta} aria-hidden="true">
            <b>Watch the film</b>
            <span>{film.length} · with sound</span>
          </span>
        </button>
      )}
    </div>
  );
}
