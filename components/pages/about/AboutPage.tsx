import Link from "@/components/ui/NavLink";
import DemoCall from "@/components/shell/DemoCall";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import PhotoSlot from "@/components/ui/PhotoSlot";
import { COMPANY } from "@/data/company";
import { INDUSTRIES } from "@/data/site";
import { ABOUT_PAGES, CAREERS, CONTACT, MAPS_URL, PARTNERS, TECHNOLOGY } from "./data";
import { SHOW_NEEDS } from "./dev";
import PageLinks from "./PageLinks";
import s from "./AboutPage.module.css";

/**
 * About. What is known about the company is printed as a company record: the
 * page's main visual, and the first screen until a real photograph leads it.
 * Every photograph and every fact the business still has to supply sits in a
 * slot or a marker that prints nothing for visitors, so the page is complete
 * without them: the record, what we make, how we work, the office, more
 * pages, the demo call. The team and customers sections hold nothing but
 * markers, so they are left out for visitors altogether.
 *
 * No founding story, no people, no customers and no figures are written here:
 * none is known (see the builder's report for the list of what is asked for).
 */

/** The record: what a company registry would print, set large. */
function Record() {
  return (
    <div className={s.record}>
      <h2 className={s.recordTitle}>Company record</h2>
      <dl className={s.rows}>
        <div className={s.row}>
          <dt>Legal name</dt>
          <dd>
            <span className={s.big}>{COMPANY.legalName}</span>
          </dd>
        </div>

        <div className={s.row}>
          <dt>Brand</dt>
          <dd>
            <span className={s.big}>{COMPANY.brand}</span>
            <span className={s.note}>The name on the product and on this website.</span>
          </dd>
        </div>

        <div className={s.row}>
          <dt>Registered office</dt>
          <dd>
            <address className={`${s.big} ${s.address}`}>
              {COMPANY.addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </dd>
        </div>

        <div className={s.row}>
          <dt>Phone</dt>
          <dd>
            <a className={`${s.big} ${s.reach} num`} href={COMPANY.phoneHref}>
              {COMPANY.phone}
            </a>
          </dd>
        </div>

        <div className={s.row}>
          <dt>Email</dt>
          <dd>
            <a className={`${s.big} ${s.reach}`} href={COMPANY.emailHref}>
              {COMPANY.email}
            </a>
          </dd>
        </div>

        <div className={s.row}>
          <dt>What we make</dt>
          <dd className={s.makes}>
            <Link href="/features" className={s.make}>
              <span className={s.big}>{COMPANY.brand}</span>{" "}
              <span className={s.note}>A fleet tracking platform</span>
              <Icon name="arrow-right" size={22} className={s.makeArrow} />
            </Link>
            <Link href="/rent360" className={s.make}>
              <span className={s.big}>Rent360</span>{" "}
              <span className={s.note}>Rental management on the same platform</span>
              <Icon name="arrow-right" size={22} className={s.makeArrow} />
            </Link>
          </dd>
        </div>

        <div className={s.row}>
          <dt>Elsewhere</dt>
          <dd>
            <ul className={s.social}>
              <li>
                <a href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer">
                  <Icon name="linkedin" size={20} />
                  LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={COMPANY.instagram} target="_blank" rel="noopener noreferrer">
                  <Icon name="instagram" size={20} />
                  Instagram<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={COMPANY.facebook} target="_blank" rel="noopener noreferrer">
                  <Icon name="facebook" size={20} />
                  Facebook<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </dd>
        </div>

        {/* Rows that hold only a gap marker: printed while developing, absent for visitors. */}
        {SHOW_NEEDS ? (
          <>
            <div className={s.row} data-dev-only="">
              <dt>Founded</dt>
              <dd>
                <Need>the year the company started, and the year LAS Tech Pvt. Ltd. was incorporated</Need>
              </dd>
            </div>
            <div className={s.row} data-dev-only="">
              <dt>Company numbers</dt>
              <dd>
                <Need>the CIN and GSTIN of LAS Tech Pvt. Ltd., if the business wants them printed here</Need>
              </dd>
            </div>
            <div className={s.row} data-dev-only="">
              <dt>People</dt>
              <dd>
                <Need>how many people work at the company, if the business wants to state it</Need>
              </dd>
            </div>
            <div className={s.row} data-dev-only="">
              <dt>Where the product runs</dt>
              <dd>
                <Need>the countries or states where customers run the product today, with something to show for each</Need>
              </dd>
            </div>
          </>
        ) : null}
      </dl>
    </div>
  );
}

interface Step {
  title: string;
  text: string;
  /** What the visitor should have to hand. */
  ready?: string;
  link?: { href: string; label: string };
  need?: string;
}

/** How a fleet starts with us: only what is known. The rest is asked for. */
const STEPS: Step[] = [
  {
    title: "A demo on a call",
    text: "We call or email you back, ask about your fleet, and show you the product live on a screen share.",
    ready: "How many vehicles you run, what kinds they are, and what you want to fix first.",
  },
  {
    title: "A tracker in each vehicle",
    text: "The platform reads Teltonika devices that use Codec 8 or 8E, Concox GT06 and Galileosky. Fuel probes, temperature probes and driver keys are read through the tracker.",
    ready: "The make and model of any tracker already fitted.",
    link: { href: PARTNERS.href, label: "Trackers we support" },
    need: "who supplies and fits trackers for a new customer (the business, a partner or the customer), and in which cities",
  },
  {
    title: "The fleet, set up",
    text: "Each tracker is registered by its IMEI, make, model and protocol. Each vehicle is added as one of 27 vehicle types.",
    ready: "A list of your vehicles.",
    need: "who does the set-up, and how long it usually takes from the first call to a working fleet",
  },
  {
    title: "Accounts for your team",
    text: "Each person signs in with their own account. Their role sets what they can do in each module, and the changes they make are written to an audit log.",
    ready: "Who needs to see what.",
    link: { href: `${TECHNOLOGY.href}#access`, label: "Accounts and access" },
  },
  {
    title: "Help afterwards",
    text: "Faults and questions are raised as support tickets inside the product. You can also call or write to us.",
    need: "support hours, and whether training is given at the start: by whom, and in which languages",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* 1. The first screen: who we are, the lead photograph once it exists, and the company record. */}
      <section className={s.top} data-tone="night" aria-labelledby="about-title">
        <div className="wrap">
          <div className={s.masthead}>
            <h1 id="about-title" className={s.title}>
              Who builds LAS Mobility.
            </h1>
            <p className={`lead ${s.lead}`}>
              {COMPANY.brandLine} We make software for people who run vehicles: a fleet tracking platform, and Rent360, the
              rental desk that runs on it.
            </p>
          </div>

          <PhotoSlot
            className={s.leadPhoto}
            width={2400}
            height={1200}
            brief="The team together at the office, standing or at work, in daylight. Everyone who agreed to appear is in frame, with the room visible behind them. Keep the top left quarter calm. Avoid: posed handshakes, people smiling at a laptop, screens that show customer data, other companies' logos."
          />

          <Record />
        </div>
      </section>

      {/* 2. What we make, and for whom. */}
      <Later>
        <section className="section" data-tone="white" aria-labelledby="build-title">
          <div className={`wrap ${s.build}`}>
            <h2 id="build-title" className={s.buildTitle}>
              Two products on one platform.
            </h2>

            <div className={s.products}>
              <div className={s.product}>
                <h3>{COMPANY.brand}</h3>
                <p>
                  The fleet platform. It shows every vehicle live, records every trip, fill and alert, and lets authorised
                  staff immobilize a parked vehicle remotely.
                </p>
                <Link href="/features" className={s.more}>
                  See the features
                  <Icon name="arrow-right" size={18} />
                </Link>
              </div>
              <div className={s.product}>
                <h3>Rent360</h3>
                <p>
                  The rental desk on the same platform: quotations, bookings, agreements, inspections with photos, invoices
                  and receipts.
                </p>
                <Link href="/rent360" className={s.more}>
                  See Rent360
                  <Icon name="arrow-right" size={18} />
                </Link>
              </div>
            </div>

            <div className={s.whom}>
              <div className={s.whomCopy}>
                <h3 id="whom-title">Who it is for</h3>
                <p>
                  People who run vehicles for work. The platform has 27 vehicle types, from cars and buses to excavators and
                  ambulances. This site has a page for each of eight kinds of fleet.
                </p>
              </div>
              <ul className={s.fleets} aria-labelledby="whom-title">
                {INDUSTRIES.map((industry) => (
                  <li key={industry.slug}>
                    <Link href={industry.href}>
                      {industry.name}
                      <Icon name="arrow-right" size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Later>

      {/* 3. How we work with a fleet. */}
      <Later>
        <section className="section" data-tone="ink" aria-labelledby="work-title">
          <div className="wrap">
            <div className={s.workHead}>
              <div className={s.workCopy}>
                <h2 id="work-title">How we work with a fleet.</h2>
                <p className="lead">What we can tell you before the first call, and what to have ready for it.</p>
              </div>
              <PhotoSlot
                className={s.workPhoto}
                width={1600}
                height={1067}
                brief="A technician fitting a tracker in a vehicle's cab: hands, the device and its wiring in frame, the dashboard behind for context. Avoid: number plates that can be read, a customer's name or logo unless they have agreed in writing."
              />
            </div>

            <p className={s.columns} aria-hidden="true">
              <span>Step</span>
              <span>What happens</span>
              <span>Have ready</span>
            </p>
            <ol className={s.steps}>
              {STEPS.map((step) => (
                <li key={step.title} className={s.step}>
                  <h3>{step.title}</h3>
                  <div className={s.stepText}>
                    <p>{step.text}</p>
                    {step.link ? (
                      <Link href={step.link.href} className={s.more}>
                        {step.link.label}
                        <Icon name="arrow-right" size={18} />
                      </Link>
                    ) : null}
                    {step.need ? (
                      <p className={s.devNote}>
                        <Need>{step.need}</Need>
                      </p>
                    ) : null}
                  </div>
                  {step.ready ? (
                    <p className={s.ready}>
                      <span className={s.readyKey}>Have ready: </span>
                      {step.ready}
                    </p>
                  ) : (
                    <p className={s.ready}>
                      <span className={s.reachKey}>Reach us</span>
                      <a href={COMPANY.phoneHref} className="num">
                        {COMPANY.phone}
                      </a>
                      <a href={COMPANY.emailHref}>{COMPANY.email}</a>
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Later>

      {/* 4. The people. Nothing is known yet, so nothing is printed for visitors. */}
      {SHOW_NEEDS ? (
        <Later>
          <section className="section" data-tone="mist" aria-labelledby="people-title" data-dev-only="">
            <div className="wrap">
              <div className={s.peopleHead}>
                <h2 id="people-title">The people.</h2>
                <p className={s.devNote}>
                  <Need>
                    the founders and team leads who agree to appear here: name, role and one sentence each on what they do. No
                    person is named on this page until then
                  </Need>
                </p>
              </div>
              <ul className={s.portraits}>
                {["first", "second", "third", "fourth"].map((which, i) => (
                  <li key={which}>
                    <PhotoSlot
                      width={800}
                      height={1000}
                      brief={
                        i === 0
                          ? "Portrait of one founder or team lead: head and shoulders, at their own desk or in the workshop, natural light, looking at the camera. Avoid: studio backdrops, cut-outs, sunglasses, a group shot cropped down."
                          : `Portrait of the ${which} person, with the same framing, light and background as the first.`
                      }
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </Later>
      ) : null}

      {/* 5. The office: one ruled row. Once the photograph exists it stands beside the row on wide screens. */}
      <Later>
        <section className="section-tight" data-tone="white" aria-labelledby="office-title">
          <div className={`wrap ${s.officeBlock}`}>
            <PhotoSlot
              className={s.officePhoto}
              width={1600}
              height={1067}
              brief="The office from the street or at its entrance, in daylight, with the building number or the company sign readable. People walking in are welcome. Avoid: a neighbour's sign filling the frame, parked vehicles with readable number plates."
            />
            <div className={s.office}>
              <h2 id="office-title">The office.</h2>
              <div className={s.officeWhere}>
                <address className={s.officeAddress}>
                  {COMPANY.addressLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
                <p className={s.officeNote}>The registered office of {COMPANY.legalName}</p>
                <p className={s.devNote}>
                  <Need>whether visitors are welcome at this address, and at what hours</Need>
                </p>
              </div>
              <Button href={MAPS_URL} variant="secondary" icon="external" target="_blank" rel="noopener noreferrer">
                Open in Google Maps<span className="visually-hidden"> (opens in a new tab)</span>
              </Button>
            </div>
          </div>
        </section>
      </Later>

      {/* 6. Customers. None may be named yet, so nothing is printed for visitors. */}
      {SHOW_NEEDS ? (
        <Later>
          <section className="section" data-tone="ink" aria-labelledby="customers-title" data-dev-only="">
            <div className={`wrap ${s.customers}`}>
              <div className={s.customersCopy}>
                <h2 id="customers-title">Customers.</h2>
                <p className={s.devNote}>
                  <Need>
                    customers who have agreed in writing to be named: the company, what they run, and one sentence each that
                    they have checked. No name or logo is printed until then
                  </Need>
                </p>
              </div>
              <PhotoSlot
                width={1600}
                height={1067}
                brief="A named customer's vehicles in their yard or on the road, taken with their written permission, with one of their people in frame if they agree. Avoid: pictures from a stock library, number plates or logos of anyone who has not agreed."
              />
            </div>
          </section>
        </Later>
      ) : null}

      {/* 7. The five pages under this one. */}
      <Later>
        <section className="section" data-tone="mist" aria-labelledby="more-title">
          <div className={`wrap ${s.moreGrid}`}>
            <div className={s.moreCopy}>
              <h2 id="more-title">More about the company.</h2>
              <p>
                For jobs, see the <Link href={CAREERS.href}>{CAREERS.name.toLowerCase()} page</Link>. To reach a person, use{" "}
                <Link href={CONTACT.href}>{CONTACT.name.toLowerCase()}</Link>.
              </p>
            </div>
            <PageLinks links={ABOUT_PAGES} labelledBy="more-title" />
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall source="about" />
      </Later>
    </>
  );
}
