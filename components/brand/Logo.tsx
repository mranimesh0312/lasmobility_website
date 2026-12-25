import { LOGO_NAVY, LOGO_TEAL, WORDMARK } from "./logoPaths";

interface LogoProps {
  /** The surface the logo sits on. Dark surfaces take the white artwork. */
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
export default function Logo({ on = "dark", className, reuse = false, title = "LAS Mobility" }: LogoProps) {
  const ink = on === "dark" ? "#ffffff" : LOGO_NAVY;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
      role="img"
      aria-label={title}
      style={{ color: ink, aspectRatio: `${WORDMARK.width} / ${WORDMARK.height}` }}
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
