import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RENT360 } from "@/data/rent360";
import Rent360Film from "./Rent360Film";
import styles from "./Rent360.module.scss";

const PATH = ["Enquiry", "Quotation", "Booking", "Agreement", "Handover", "Tracking", "Return", "Invoice", "Analytics"];

/** Home page: introduces Rent360 with its film and links to the module page. */
export default function Rent360Teaser() {
  return (
    <section className={`${styles.page} ${styles.teaser}`} aria-labelledby="rent360-teaser-title">
      <div className={`${styles.wrap} ${styles.teaserGrid}`}>
        <div className={styles.teaserCopy}>
          <p className={styles.kicker}>
            New module <i>/</i> Rental &amp; leasing
          </p>
          <Image className={styles.wordmark} src="/rent360/rent360-wordmark.png" alt="Rent360" width={824} height={158} />
          <h2 id="rent360-teaser-title" className={styles.h2}>
            {RENT360.tagline}
          </h2>
          <p className={styles.sub}>
            Rental and leasing management on the LAS Mobility platform. Quote, book, sign, hand over, track, return and invoice without leaving one dashboard.
          </p>
          <ol className={styles.path} aria-label="The rental journey">
            {PATH.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
          <Link href="/rent360" className={styles.primary}>
            Explore Rent360 <ArrowRight size={17} />
          </Link>
        </div>
        <Rent360Film className={styles.teaserFilm} />
      </div>
    </section>
  );
}
