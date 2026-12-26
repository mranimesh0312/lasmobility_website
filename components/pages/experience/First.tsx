import Link from "@/components/ui/NavLink";
import type { ReactNode } from "react";
import Crumbs, { type Crumb } from "@/components/ui/Crumbs";
import Icon from "@/components/ui/Icon";
import Start from "./Start";
import s from "./Tour.module.css";

const BASE = "/v2/experience";

/** One crop of a still: its file name and the widths it was saved at. */
interface Crop {
  name: string;
  widths: number[];
  /** Pixel size of the largest file, for the box the picture is given before it loads. */
  width: number;
  height: number;
}

const set = (crop: Crop, ext: "avif" | "webp") => crop.widths.map((w) => `${BASE}/${crop.name}-${w}.${ext} ${w}w`).join(", ");

interface FirstProps {
  /** "bleed": on wide screens the still fills the first screen, as the tour's own stage does. */
  layout: "bleed" | "split";
  trail: Crumb[];
  here: string;
  title: string;
  lead: ReactNode;
  /** How big the download is, in a sentence. */
  weight: ReactNode;
  /** Short lines under the button: which screens it suits, what the data is. */
  notes: ReactNode[];
  /** The same content without 3D. */
  plain: { href: string; label: string; text: string; /** As it reads in a sentence: "the features page". */ name: string };
  /** The still shown at every width, or below the wide one's breakpoint. */
  still: Crop;
  /** A wider crop for the "bleed" layout. */
  wide?: Crop;
  alt: string;
  caption: string;
}

/**
 * The first screen of a 3D tour page, sent from the server: what the tour
 * shows, a still from it, how big it is, the start button, and the way to
 * the same content without 3D. It holds no three.js, no model and no video.
 */
export default function First({ layout, trail, here, title, lead, weight, notes, plain, still, wide, alt, caption }: FirstProps) {
  const sizes = "(min-width: 64em) 50vw, 100vw";
  return (
    <section className={s.first} data-tone="ink" data-layout={layout} aria-labelledby="tour-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <Crumbs trail={trail} here={here} />
          <h1 id="tour-title" className={s.title}>
            {title}
          </h1>
          <p className={`lead ${s.lead}`}>{lead}</p>

          <Start fallbackHref={plain.href} fallbackLabel={plain.name}>
            {weight}
          </Start>

          {/* Printed for everyone, shown only where the device asks for less motion. */}
          <p className={s.calm}>
            Your device asks for less motion, so the scene changes in steps instead of gliding. It still changes as you scroll.
          </p>
        </div>

        <figure className={s.figure}>
          <picture>
            {wide ? (
              <>
                <source media="(min-width: 76em)" type="image/avif" srcSet={set(wide, "avif")} sizes="100vw" width={wide.width} height={wide.height} />
                <source media="(min-width: 76em)" type="image/webp" srcSet={set(wide, "webp")} sizes="100vw" width={wide.width} height={wide.height} />
              </>
            ) : null}
            <source type="image/avif" srcSet={set(still, "avif")} sizes={sizes} />
            <source type="image/webp" srcSet={set(still, "webp")} sizes={sizes} />
            <img
              src={`${BASE}/${still.name}-${still.widths[Math.min(1, still.widths.length - 1)]}.webp`}
              alt={alt}
              width={still.width}
              height={still.height}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <figcaption className={s.caption}>{caption}</figcaption>
        </figure>

        <div className={s.more}>
          <ul className={s.notes}>
            {notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>

          <p className={s.alt}>
            <span>{plain.text}</span>
            <Link className={s.link} href={plain.href}>
              {plain.label}
              <Icon name="arrow-right" size={18} />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
