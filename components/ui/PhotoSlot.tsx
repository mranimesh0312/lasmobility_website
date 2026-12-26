import s from "./PhotoSlot.module.css";

interface PhotoSlotProps {
  /** What the photograph must show, written for the photographer. */
  brief: string;
  /** Width and height the layout wants, in pixels, e.g. 1600 and 1067. */
  width: number;
  height: number;
  /**
   * The picture, once it exists: a path under /public without the extension,
   * e.g. "/v2/photos/office". Both .avif and .webp must be there.
   */
  src?: string;
  /** Needed as soon as `src` is set. Describes the picture for someone who cannot see it. */
  alt?: string;
  className?: string;
}

/**
 * A place for a real photograph the business still has to supply.
 * Until `src` is set it prints a labelled frame while developing (and on a
 * build made with NEXT_PUBLIC_SHOW_NEEDS=1) and nothing at all for visitors,
 * so a page must also read well without it. No stock pictures stand in.
 */
export default function PhotoSlot({ brief, width, height, src, alt, className }: PhotoSlotProps) {
  if (src) {
    return (
      <picture className={`${s.photo} ${className ?? ""}`}>
        <source type="image/avif" srcSet={`${src}.avif`} />
        <img src={`${src}.webp`} width={width} height={height} alt={alt ?? ""} loading="lazy" decoding="async" />
      </picture>
    );
  }
  const show = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_NEEDS === "1";
  if (!show) return null;
  return (
    <div className={`${s.slot} ${className ?? ""}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <p className="need">
        [NEED: photo, {width} x {height} px, {width >= height ? "landscape" : "portrait"}. {brief}]
      </p>
    </div>
  );
}
