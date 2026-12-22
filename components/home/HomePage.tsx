import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, Mail, Phone } from "lucide-react";
import FilmHero from "@/components/animations/FilmHero";
import DemoButton from "@/components/rent360/DemoButton";
import Rent360Teaser from "@/components/rent360/Rent360Teaser";
import AppReplica from "@/components/replica/AppReplica";
import { COMPANY } from "@/data/company";
import { faqs } from "@/data/faqs";
import { AI_CAPABILITIES, BAND_WORDS, HOME_STATS, INDUSTRIES, PLATFORM } from "@/data/home";
import DesktopOnly from "./DesktopOnly";
import PlatformUI from "./PlatformUI";
import Rail from "./Rail";
import s from "./Home.module.scss";

const pad = (n: number) => String(n).padStart(2, "0");

export default function HomePage() {
  return (
    <div className={s.page}>
      {/* Hero: the fleet film. The animated 3D story opens from it, on /experience. */}
      <FilmHero />

      <section className={s.statsBlock}>
        <dl className={s.stats}>
          {HOME_STATS.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Band */}
      <div className={s.band} aria-hidden="true">
        <div className={s.bandTrack}>
          {[0, 1].map((copy) => (
            <p key={copy}>
              {BAND_WORDS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </p>
          ))}
        </div>
      </div>

      {/* Platform */}
      <section className={s.section}>
        <div className={s.wrap}>
          <header className={s.head}>
            <p className={s.kicker}>The platform</p>
            <h2 className={s.h2}>Six jobs it does before your first coffee.</h2>
            <p className={s.sub}>Each one is a module you can switch on. The small screens below use demo data.</p>
          </header>
          <div className={s.cards}>
            {PLATFORM.map((m, i) => (
              <article key={m.id} className={s.card} style={{ "--i": i } as CSSProperties}>
                <div className={s.cardCopy}>
                  <p className={s.cardNo}>
                    <b>{pad(i + 1)}</b> {m.name}
                  </p>
                  <h3>{m.title}</h3>
                  <p className={s.cardBody}>{m.body}</p>
                  <Link href={m.href} className={s.cardLink}>
                    Explore {m.name.toLowerCase()} <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <div className={s.cardUi}>
                  <PlatformUI id={m.id} />
                </div>
              </article>
            ))}
          </div>
          <p className={s.more}>
            <Link href="/features">
              All features, including dash cam and driver identification <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <Rent360Teaser />

      <DesktopOnly>
        <section className={s.replica}>
          <div className={s.wrap}>
            <header className={s.head}>
              <p className={s.kicker}>Inside the dashboard</p>
              <h2 className={s.h2}>The screen your team opens every morning.</h2>
            </header>
          </div>
          <AppReplica />
        </section>
      </DesktopOnly>

      {/* Industries */}
      <section className={`${s.section} ${s.sectionInk}`}>
        <div className={s.wrap}>
          <header className={s.head}>
            <p className={s.kicker}>Industries</p>
            <h2 className={s.h2}>Built for fleets that cannot stop.</h2>
          </header>
        </div>
        <Rail label="Industries">
          {INDUSTRIES.map((ind, i) => (
            <Link key={ind.title} href="/industries" className={s.ind}>
              <Image src={ind.image} alt="" fill sizes="(min-width: 992px) 340px, 74vw" />
              <span className={s.indNo}>
                {pad(i + 1)} / {INDUSTRIES.length}
              </span>
              <span className={s.indCopy}>
                <b>{ind.title}</b>
                <small>{ind.body}</small>
              </span>
            </Link>
          ))}
        </Rail>
      </section>

      {/* AI */}
      <section className={s.section}>
        <div className={s.wrap}>
          <header className={s.head}>
            <p className={s.kicker}>AI intelligence</p>
            <h2 className={s.h2}>Data in. Next action out.</h2>
            <p className={s.sub}>
              The platform reads every trip, reading and event, then tells your team what to look at first.
            </p>
          </header>
          <ol className={s.ai}>
            {AI_CAPABILITIES.map((c, i) => (
              <li key={c.title}>
                <span>{pad(i + 1)}</span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </li>
            ))}
          </ol>
          <p className={s.more}>
            <Link href="/ai-intelligence">
              How the AI layer works <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className={`${s.section} ${s.sectionDeep}`}>
        <div className={`${s.wrap} ${s.faqGrid}`}>
          <header className={s.head}>
            <p className={s.kicker}>Questions</p>
            <h2 className={s.h2}>Before you book the demo.</h2>
            <p className={s.sub}>
              Something else? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> or write to{" "}
              <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
            </p>
          </header>
          <div className={s.faq}>
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>
                  {f.q}
                  <i aria-hidden="true" />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Close */}
      <section className={s.close}>
        <div className={s.wrap}>
          <h2>
            Put your fleet
            <br />
            on one screen.
          </h2>
          <div className={s.closeRow}>
            <DemoButton source="home-close" className={s.primary}>
              <CalendarCheck size={18} aria-hidden="true" /> Book a demo
            </DemoButton>
            <a href={COMPANY.phoneHref} className={s.contact}>
              <Phone size={17} aria-hidden="true" /> {COMPANY.phone}
            </a>
            <a href={COMPANY.emailHref} className={s.contact}>
              <Mail size={17} aria-hidden="true" /> {COMPANY.email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
