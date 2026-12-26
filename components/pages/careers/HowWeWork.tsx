import Link from "@/components/ui/NavLink";
import Icon from "@/components/ui/Icon";
import Need from "@/components/ui/Need";
import PhotoSlot from "@/components/ui/PhotoSlot";
import { COMPANY } from "@/data/company";
import { COMPANY_LINKS } from "@/data/site";
import s from "./HowWeWork.module.css";

const TECHNOLOGY = COMPANY_LINKS.find((c) => c.href === "/about/technology");

/**
 * What the team makes. Each line is a claim the product pages already make
 * (V2-PLAN.md section 5), and each links to the page that shows it.
 */
const MAKES = [
  {
    href: "/features",
    name: "The fleet platform",
    line: "Live tracking, trips, alerts, fuel, driver safety and reports for vehicle fleets.",
  },
  {
    href: "/rent360",
    name: "Rent360",
    line: "The rental desk on the same platform: quotations, bookings, agreements, inspections and invoices.",
  },
  {
    href: "/ai-intelligence",
    name: "AI in the product",
    line: "Five analysis screens and a chat assistant. They suggest, and a person decides.",
  },
  {
    href: TECHNOLOGY?.href ?? "/about/technology",
    name: "Trackers and their data",
    line: "The software that reads Teltonika, Concox GT06 and Galileosky trackers.",
  },
];

/**
 * How we work. Only what is known is stated: what the team makes, that the
 * product is the company's own code, and where the company is registered.
 * The size of the team is not known, so it is not described.
 * What the old page said about remote work, pay, learning budgets and pace had
 * nothing behind it, so each of those is a marker here and prints nothing for
 * visitors; the sentences around the markers read whole without them.
 */
export default function HowWeWork() {
  return (
    <section className="section" data-tone="mist" aria-labelledby="work-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h2 id="work-title">How we work</h2>
          <p className="lead">We build our own product. This is what we can tell you before you apply.</p>

          {/* Real photographs, when the business has them. The frames print only while developing.
              Both are the same shape, so they line up where they stand side by side. */}
          <div className={s.photos}>
            <PhotoSlot
              width={1600}
              height={1067}
              brief="People at work in the office: three or four of the team at their desks or around one table, mid-task, in daylight, with the room visible. Avoid: posed group shots, people smiling at a laptop, screens that show customer data, other companies' logos."
            />
            <PhotoSlot
              width={1600}
              height={1067}
              brief="The office itself: the working room seen from the door or a corner, desks and meeting table in frame, with or without people. Avoid: an empty showroom look, readable whiteboards or screens, other companies' logos."
            />
          </div>
        </div>

        <dl className={s.facts}>
          <div className={s.fact}>
            <dt>What we make</dt>
            <dd>
              <ul className={s.makes}>
                {MAKES.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href} className={s.make}>
                      <span className={s.makeName}>{m.name}</span>
                      <Icon name="arrow-right" size={20} className={s.arrow} />
                      <span className={s.makeLine}>{m.line}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>

          <div className={s.fact}>
            <dt>Who builds it</dt>
            <dd>
              <p>
                The web app, the mobile app, the server and the software that reads the trackers are our own code.{" "}
                <Need>how the team is organised and how work is planned and reviewed, in a few true sentences</Need>
              </p>
            </dd>
          </div>

          <div className={s.fact}>
            <dt>Where we are</dt>
            <dd>
              <p>{COMPANY.legalName}, the company behind {COMPANY.brand}, has its registered office at:</p>
              <address className={s.address}>
                {COMPANY.addressLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </address>
            </dd>
          </div>

          <div className={s.fact}>
            <dt>Where you would work</dt>
            <dd>
              <p>
                Each role lists its own location.{" "}
                <Need>which roles are based at the Gurugram office, which in the cities listed, and the remote working policy</Need>
              </p>
            </dd>
          </div>

          <div className={s.fact}>
            <dt>Pay, benefits and interviews</dt>
            <dd>
              <p>
                Not listed on this page. You can ask at <a href={COMPANY.emailHref}>{COMPANY.email}</a> before you apply.{" "}
                <Need>pay policy and benefits we can publish for each role</Need>{" "}
                <Need>the interview steps for each team, and how long a reply usually takes</Need>
              </p>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
