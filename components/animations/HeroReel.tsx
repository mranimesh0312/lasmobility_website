"use client";

import { useEffect, useRef, useState } from "react";

/** Widescreen cut (1920x1080) for wide screens, portrait cut (1080x1350) for phones. */
const WIDE = "(min-width: 900px)";
const FILM = { wide: "/hero-fleet-wide.mp4", tall: "/hero-fleet-tall.mp4" };
const POSTER = { wide: "/hero-fleet-wide-poster.jpg", tall: "/hero-fleet-tall-poster.jpg" };

/**
 * Looping, silent footage behind the home hero: three shots cut from the LAS
 * Mobility film, each exported in the shape of the screen it fills (a tall
 * crop stretched across a desktop is what made the hero look soft).
 *
 * The opening frame is a real image, chosen per screen shape by the browser
 * and painted with the HTML; the video sits on top of it and is transparent
 * until it has frames. It only plays while on screen and not `paused`, and
 * visitors who ask for reduced motion or data saving keep the still frame.
 *
 * Both elements take `className` and are expected to fill a positioned
 * parent (position: absolute; inset: 0; object-fit: cover).
 */
export default function HeroReel({ className, paused = false }: { className?: string; paused?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const onScreen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (paused) el.pause();
    else if (onScreen.current) void el.play().catch(() => undefined);
  }, [paused]);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      if (entry.isIntersecting && !pausedRef.current) void el.play().catch(() => undefined);
      else el.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const frame = (
    <picture style={{ display: "contents" }}>
      <source media={WIDE} srcSet={POSTER.wide} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={className} src={POSTER.tall} alt="" aria-hidden="true" fetchPriority="high" decoding="async" />
    </picture>
  );
  if (still) return frame;
  return (
    <>
      {frame}
      <video ref={ref} className={className} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" tabIndex={-1}>
        <source src={FILM.wide} type="video/mp4" media={WIDE} />
        <source src={FILM.tall} type="video/mp4" />
      </video>
    </>
  );
}
