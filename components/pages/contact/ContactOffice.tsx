import { Fragment } from "react";
import Button from "@/components/ui/Button";
import Need from "@/components/ui/Need";
import { COMPANY } from "@/data/company";
import s from "./Contact.module.css";

/** A search for the address as written, so the link needs no coordinates of its own. */
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COMPANY.addressLines.join(", "))}`;

/**
 * The office, as the page's one drawing: the address set on a road sign. The
 * words on the sign are the real address text, so they can be read aloud,
 * selected and copied. No map is loaded and no landmark is drawn.
 */
export default function ContactOffice() {
  return (
    <section className={s.office} data-tone="mist" aria-labelledby="office-title">
      <div className={`wrap ${s.officeGrid}`}>
        <div className={s.officeCopy}>
          <h2 id="office-title">Where we are.</h2>
          <p className={s.officeText}>{COMPANY.brandLine}</p>
          <Button href={MAPS_URL} variant="secondary" icon="external" target="_blank" rel="noopener noreferrer">
            Open in Google Maps<span className="visually-hidden"> (opens in a new tab)</span>
          </Button>
          <p className={s.officeNeed}>
            <Need>office hours, and the hours the phone is answered, to print under this button</Need>
          </p>
        </div>

        <div className={s.sign}>
          <div className={s.plate} data-tone="teal">
            <address className={s.plateFace}>
              <span className={s.plateName}>{COMPANY.legalName}</span>
              {COMPANY.addressLines.map((line, i) =>
                i === 0 ? (
                  <span key={line} className={s.plateBig}>
                    {line.split(" ").map((word, n) => (
                      <Fragment key={n}>
                        {n > 0 ? " " : null}
                        {/* Short words stay whole; a very long one may still wrap. */}
                        <span className={word.length <= 14 ? s.plateWord : undefined}>{word}</span>
                      </Fragment>
                    ))}
                  </span>
                ) : (
                  <span key={line} className={s.plateLine}>
                    {line}
                  </span>
                )
              )}
            </address>
          </div>
          <div className={s.posts} aria-hidden="true">
            <span />
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}
