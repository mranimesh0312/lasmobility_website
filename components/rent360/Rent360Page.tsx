import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CalendarCheck, Mail, Phone } from "lucide-react";
import MotionReveal from "@/components/animations/MotionReveal";
import { COMPANY } from "@/data/company";
import Rent360Screen from "./Rent360Screens";
import { BEYOND, CAPABILITIES, RENT360, RENTAL_MODELS } from "@/data/rent360";
import DemoButton from "./DemoButton";
import Rent360Film from "./Rent360Film";
import Rent360Steps from "./Rent360Steps";
import Explore3DLink from "./Explore3DLink";
import styles from "./Rent360.module.scss";

/** Rent360: the rental and leasing module, told the way its film tells it. */
export default function Rent360Page() {
  return (
    <div className={styles.page}>
      {/* Hero: name, promise, film */}
      <section className={styles.hero}>
        <div className={`${styles.wrap} ${styles.heroTop}`}>
          <div className={styles.heroTitle}>
            <p className={styles.kicker}>
              New module <i>/</i> Rental &amp; leasing management
            </p>
            <Image
              className={styles.wordmark}
              src="/rent360/rent360-wordmark.png"
              alt="Rent360 by LAS Mobility"
              width={824}
              height={158}
              priority
            />
            <h1 className={styles.h1}>
              Every rental. <em>One connected journey.</em>
            </h1>
          </div>
          <div className={styles.heroSide}>
            <p className={styles.lead}>{RENT360.lead}</p>
            <div className={styles.ctas}>
              <DemoButton source="rent360-hero" className={styles.primary}>
                <CalendarCheck size={17} /> Book your demo
              </DemoButton>
              <a href="#journey" className={styles.ghost}>
                See the journey <ArrowDown size={16} />
              </a>
              <Explore3DLink className={styles.ghost} />
            </div>
          </div>
          <Rent360Film className={styles.heroFilm} priority />
        </div>
      </section>

      {/* The twelve-step journey */}
      <section id="journey" className={styles.section}>
        <div className={styles.wrap}>
          <header className={styles.head}>
            <p className={styles.kicker}>The journey</p>
            <h2 className={styles.h2}>From the first enquiry to the final payment.</h2>
            <p className={styles.sub}>Twelve steps, one record. Follow a single rental the way your counter team will run it.</p>
            <div className={styles.ctas}>
              <Explore3DLink className={styles.ghost}>Watch this journey in 3D</Explore3DLink>
            </div>
          </header>
          <Rent360Steps />
        </div>
      </section>

      {/* Leasing, maintenance */}
      <section className={`${styles.section} ${styles.sectionDeep}`}>
        <div className={styles.wrap}>
          <header className={styles.head}>
            <p className={styles.kicker}>Beyond the single rental</p>
            <h2 className={styles.h2}>Contracts, renewals and the fleet behind them.</h2>
          </header>
          <div className={styles.beyond}>
            {BEYOND.map((b) => (
              <MotionReveal key={b.title} as="article" className={styles.beyondRow} y={18}>
                <div className={styles.screen}>
                  <Rent360Screen id={b.screen} focus={b.focus} />
                </div>
                <div className={styles.beyondCopy}>
                  <p className={styles.kicker}>{b.eyebrow}</p>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                  <ul className={styles.ticks}>
                    {b.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Rental models */}
      <section className={styles.section}>
        <div className={styles.wrap}>
          <header className={styles.head}>
            <p className={styles.kicker}>Rental models</p>
            <h2 className={styles.h2}>One platform for every way you rent.</h2>
          </header>
          <ol className={styles.models}>
            {RENTAL_MODELS.map((m, i) => (
              <li key={m.name}>
                <span className={styles.modelNo}>{String(i + 1).padStart(2, "0")}</span>
                <b>{m.name}</b>
                <span className={styles.modelNote}>{m.note}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Everything it runs */}
      <section className={`${styles.section} ${styles.sectionDeep}`}>
        <div className={styles.wrap}>
          <header className={styles.head}>
            <p className={styles.kicker}>In the platform</p>
            <h2 className={styles.h2}>Every process, every vehicle, every customer. Connected.</h2>
          </header>
          <div className={styles.caps}>
            {CAPABILITIES.map((c) => (
              <div key={c.title}>
                <h3>{c.title}</h3>
                <ul>
                  {c.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className={styles.platformNote}>
            Rent360 runs on the same telematics as the LAS Mobility fleet platform.{" "}
            <Link href="/features/live-tracking">
              See live tracking <ArrowUpRight size={15} />
            </Link>
          </p>
        </div>
      </section>

      {/* Close */}
      <section className={`${styles.close} theme-dark-scope`}>
        <div className={styles.wrap}>
          <p className={styles.closeLines}>
            {RENT360.closing.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
          <div className={styles.closeRow}>
            <DemoButton source="rent360-close" className={styles.primary}>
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
