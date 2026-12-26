import { LOGO_NAVY, LOGO_TEAL, WORDMARK } from "./logoPaths";
import s from "./Logo.module.css";

interface LogoProps {
  /**
   * Leave out to follow the surface and the mode (white artwork on dark, navy
   * on light). Set it where the surface is fixed, such as a printed sheet.
   */
  on?: "dark" | "light";
  className?: string;
  /**
   * The header draws the artwork once; later copies on the same page point at
   * it instead of repeating 12 KB of path data.
   */
  reuse?: boolean;
  title?: string;
}

const ART_ID = "las-wordmark-art";

/** The official LAS Mobility wordmark as inline vector. */
export default function Logo({ on, className, reuse = false, title = "LAS Mobility" }: LogoProps) {
  const fixed = on === "dark" ? "#ffffff" : on === "light" ? LOGO_NAVY : undefined;
  return (
    <svg
      className={className ? `${s.art} ${className}` : s.art}
      viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
      role="img"
      aria-label={title}
      style={{ color: fixed, aspectRatio: `${WORDMARK.width} / ${WORDMARK.height}` }}
    >
      {reuse ? (
        <use href={`#${ART_ID}`} />
      ) : (
        <g id={ART_ID}>
          <path fill="currentColor" fillRule="evenodd" d={WORDMARK.ink} />
          <path fill={LOGO_TEAL} d={WORDMARK.teal} />
        </g>
      )}
    </svg>
  );
}
