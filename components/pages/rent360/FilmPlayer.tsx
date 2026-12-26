"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Icon from "@/components/ui/Icon";
import s from "./Film.module.css";

const POSTER = "/v2/rent360/film-poster";
const SIZES = "(min-width: 64em) 46rem, 100vw";
const FILM_1080 = "/rent360/rent360-film-1080.mp4";
const FILM_720 = "/rent360/rent360-film-720.mp4";

interface Connection {
  saveData?: boolean;
  effectiveType?: string;
}

function srcSet(ext: string) {
  return [640, 960, 1600].map((w) => `${POSTER}-${w}.${ext} ${w}w`).join(", ");
}

/**
 * The film, behind its poster. Until the play button is pressed the page holds
 * a picture and a button and nothing else: no <video>, no film file, no
 * captions file. Pressing play puts the player in the poster's place, picks
 * the smaller file on a phone or a slow or metered connection, and starts it.
 */
export default function FilmPlayer() {
  const [film, setFilm] = useState<{ src: string; poster: string } | null>(null);
  const picture = useRef<HTMLImageElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  function play() {
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const slow = connection?.saveData === true || /(^|-)2g$|^3g$/.test(connection?.effectiveType ?? "");
    const small = window.matchMedia("(max-width: 47.99em)").matches;
    const poster = picture.current?.currentSrc || `${POSTER}-960.webp`;
    flushSync(() => setFilm({ src: small || slow ? FILM_720 : FILM_1080, poster }));
    const player = video.current;
    if (!player) return;
    player.focus();
    /* Play was asked for by a press, so it is allowed. If the browser still
       refuses, the player's own controls are there. */
    void player.play().catch(() => undefined);
  }

  return (
    <div className={s.player}>
      {film ? (
        <video ref={video} className={s.video} controls playsInline poster={film.poster} aria-label="Rent360 film, 1 minute 30 seconds">
          <source src={film.src} type="video/mp4" />
          <track kind="captions" src="/rent360/rent360-film.vtt" srcLang="en" label="English" default />
        </video>
      ) : (
        <>
          <picture>
            <source type="image/avif" srcSet={srcSet("avif")} sizes={SIZES} />
            <source type="image/webp" srcSet={srcSet("webp")} sizes={SIZES} />
            <img
              ref={picture}
              className={s.poster}
              src={`${POSTER}-960.webp`}
              alt=""
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <button type="button" className={s.play} onClick={play}>
            <span className={s.playIcon}>
              <Icon name="play" size={26} />
            </span>
            <span className={s.playText}>
              Play the film
              <span className={s.length}>
                <span className="visually-hidden">, </span>1 min 30 s
              </span>
            </span>
          </button>
        </>
      )}
    </div>
  );
}
