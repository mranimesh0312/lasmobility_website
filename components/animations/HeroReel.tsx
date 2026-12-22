"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Looping, silent footage behind the phone/tablet hero: three shots cut from
 * the LAS Mobility film. The poster paints first; the video only plays while
 * on screen, and visitors who ask for reduced motion or data saving keep the
 * still frame.
 */
export default function HeroReel({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void el.play().catch(() => undefined);
      else el.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (still) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src="/hero-fleet-poster.jpg" alt="" aria-hidden="true" />;
  }
  return (
    <video
      ref={ref}
      className={className}
      poster="/hero-fleet-poster.jpg"
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    >
      {/* Wide screens show the reel as a large panel and get the sharper cut. */}
      <source src="/hero-fleet-1080.mp4" type="video/mp4" media="(min-width: 900px)" />
      <source src="/hero-fleet.mp4" type="video/mp4" />
    </video>
  );
}
