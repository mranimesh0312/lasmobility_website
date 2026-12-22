import Link from "next/link";
import { ArrowLeft, CalendarCheck, Mail, Phone } from "lucide-react";
import { COMPANY } from "@/data/company";
import { RENT360 } from "@/data/rent360";
import DemoButton from "./DemoButton";
import Rent360Journey from "./Rent360Journey";
import styles from "./Rent360.module.scss";

/** The Rent360 journey told in 3D: one vehicle followed through the twelve steps. Opened from /rent360. */
export default function Rent360ExperiencePage() {
  return (
    <div className={styles.page}>
      <section className={styles.section}>
        <div className={styles.wrap}>
          <header className={styles.head}>
            <p className={styles.kicker}>
              Rent360 <i>/</i> The journey in 3D
            </p>
            <h1 className={styles.h2}>From the first enquiry to the final payment.</h1>
            <p className={styles.sub}>Twelve steps, one vehicle. Scroll to follow a single rental the way your counter team will run it.</p>
            <div className={styles.ctas}>
              <Link href="/rent360" className={styles.ghost}>
                <ArrowLeft size={16} aria-hidden="true" /> Back to Rent360
              </Link>
            </div>
          </header>
          <Rent360Journey />
        </div>
      </section>

      <section className={`${styles.close} theme-dark-scope`}>
        <div className={styles.wrap}>
          <p className={styles.closeLines}>
            {RENT360.closing.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
          <div className={styles.closeRow}>
            <DemoButton source="rent360-3d-close" className={styles.primary}>
              <CalendarCheck size={17} /> Book your demo today
            </DemoButton>
            <a href={COMPANY.phoneHref} className={styles.contactLink}>
              <Phone size={15} /> {COMPANY.phone}
            </a>
            <a href={COMPANY.emailHref} className={styles.contactLink}>
              <Mail size={15} /> {COMPANY.email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
