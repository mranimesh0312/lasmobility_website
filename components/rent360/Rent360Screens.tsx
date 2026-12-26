import Image from "next/image";
import type { ReactNode } from "react";
import { BarChart3, Briefcase, CalendarCheck, Car, Check, CheckCircle2, CreditCard, FileText, Info, LayoutGrid, MapPin, TriangleAlert } from "lucide-react";
import s from "./Rent360Screens.module.scss";

/**
 * The Rent360 product screens, built in HTML and CSS from the product film
 * (same labels and demo values). Each screen is a small app window that
 * reflows by its own width: two panels side by side when there is room, one
 * column on a phone. Nothing here is a screenshot, so nothing gets cropped.
 */

export type ScreenId =
  | "overview" | "quotation" | "booking" | "agreement" | "checkout" | "tracking"
  | "checkin" | "invoice" | "leasing" | "maintenance" | "analytics";

// ---------- small building blocks ----------
function Row({ k, v, tone }: { k: string; v: string; tone?: "good" | "warn" | "strong" }) {
  return (
    <div className={s.row} data-tone={tone}>
      <span>{k}</span>
      <b>{v}</b>
    </div>
  );
}

function Field({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className={s.field}>
      <span>{label}</span>
      <b>
        {value}
        {ok && <Check size={13} strokeWidth={3} aria-label="verified" />}
      </b>
    </div>
  );
}

function Toast({ title, sub }: { title: string; sub: string }) {
  return (
    <div className={s.toast}>
      <CheckCircle2 size={18} aria-hidden="true" />
      <span>
        <b>{title}</b>
        <small>{sub}</small>
      </span>
    </div>
  );
}

function Card({ title, tag, tone, children }: { title: string; tag?: string; tone?: "warn"; children: ReactNode }) {
  return (
    <div className={s.box}>
      <header className={s.cardHead}>
        <h4>{title}</h4>
        {tag && <em data-tone={tone}>{tag}</em>}
      </header>
      {children}
    </div>
  );
}

function Tile({ label, value, note, tone }: { label: string; value: string; note?: string; tone?: "good" | "warn" }) {
  return (
    <div className={s.tile} data-tone={tone}>
      <span>{label}</span>
      <b>{value}</b>
      {note && <small>{note}</small>}
    </div>
  );
}

const Signature = () => <span className={s.signature}>Maya Thomas</span>;

const Photo = ({ src, label, alt }: { src: string; label: string; alt: string }) => (
  <figure className={s.photo}>
    <Image src={src} alt={alt} width={360} height={262} sizes="160px" />
    <figcaption>
      {label} <Check size={11} strokeWidth={3} aria-hidden="true" />
    </figcaption>
  </figure>
);

// ---------- charts ----------
function Spark() {
  return (
    <svg className={s.spark} viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 62 C30 58 40 50 62 50 S100 54 120 38 S160 34 180 40 S225 18 245 22 S280 12 300 8 V80 H0 Z" className={s.sparkArea} />
      <path d="M0 62 C30 58 40 50 62 50 S100 54 120 38 S160 34 180 40 S225 18 245 22 S280 12 300 8" className={s.sparkLine} />
    </svg>
  );
}

const BRANCH_BARS = [
  { day: "10", total: 146, parts: [52, 46, 48] },
  { day: "11", total: 163, parts: [58, 52, 53] },
  { day: "12", total: 173, parts: [62, 56, 55] },
  { day: "13", total: 174, parts: [62, 57, 55] },
  { day: "14", total: 202, parts: [74, 66, 62] },
  { day: "15", total: 219, parts: [80, 72, 67] },
];

function Bars() {
  return (
    <div className={s.bars} role="img" aria-label="Bookings by branch rising from 146 on 10 December to 219 on 15 December">
      {BRANCH_BARS.map((b) => (
        <div key={b.day} className={s.barCol}>
          <small>{b.total}</small>
          <span style={{ height: `${(b.total / 219) * 100}%` }}>
            {b.parts.map((p, i) => (
              <i key={i} style={{ flexGrow: p }} />
            ))}
          </span>
          <em>{b.day} Dec</em>
        </div>
      ))}
    </div>
  );
}

// ---------- screens ----------
interface ScreenDef {
  title: string;
  crumb: string;
  nav: number;
  panels: ReactNode[];
}

const SCREENS: Record<ScreenId, ScreenDef> = {
  overview: {
    title: "Fleet overview",
    crumb: "All branches · 12 Dec 2026",
    nav: 0,
    panels: [
      <>
        <div className={s.tiles}>
          <Tile label="Total fleet" value="240" note="3 rental branches" />
          <Tile label="Available" value="40" note="Ready for pickup" tone="good" />
          <Tile label="Active rentals" value="192" note="80% utilisation" />
          <Tile label="Overdue returns" value="6" note="Included in active" tone="warn" />
        </div>
        <div className={s.inset}>
          <Card title="Vehicle utilisation" tag="Last 7 days">
            <p className={s.big}>
              80% <small>192 of 240 vehicles on rent</small>
            </p>
            <Spark />
          </Card>
        </div>
      </>,
      <>
        <div className={s.pair}>
          <Tile label="Revenue this month" value="AED 648,000" />
          <Tile label="Outstanding payments" value="AED 42,850" tone="warn" />
        </div>
        <div className={s.inset}>
          <Card title="Pickup calendar" tag="18 bookings">
            <ol className={s.week}>
              {["Sat 12", "Sun 13", "Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18"].map((d, i) => (
                <li key={d} data-on={i === 0}>
                  <small>{d.split(" ")[0]}</small>
                  <b>{d.split(" ")[1]}</b>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </>,
    ],
  },
  quotation: {
    title: "Create quotation",
    crumb: "Enquiry · ENQ-1042",
    nav: 1,
    panels: [
      <Card key="a" title="Rental details" tag="Dubai Marina">
        <div className={s.fields}>
          <Field label="Customer" value="Maya Thomas" />
          <Field label="Vehicle class" value="Compact sedan" />
          <Field label="Rental dates" value="12 – 15 Dec 2026" />
          <Field label="Rate plan" value="Daily · AED 150" />
          <Field label="Insurance" value="Standard cover included" />
          <Field label="Discount" value="10% on base rate" />
        </div>
        <p className={s.checkLine}>
          <i aria-hidden="true">
            <Check size={11} strokeWidth={3.5} />
          </i>
          Additional driver <b>+ AED 45.00</b>
        </p>
      </Card>,
      <Card key="b" title="Maya Thomas" tag="Quotation · QT-1042">
        <Row k="3 days × AED 150" v="450.00" />
        <Row k="Additional driver" v="45.00" />
        <Row k="Rental discount" v="−45.00" tone="good" />
        <Row k="VAT 5%" v="22.50" />
        <p className={s.total}>
          Quote total <b>AED 472.50</b>
        </p>
        <Toast title="Quotation approved" sub="QT-1042 · Convert to booking" />
      </Card>,
    ],
  },
  booking: {
    title: "New booking",
    crumb: "Quotation · QT-1042",
    nav: 2,
    panels: [
      <Card key="a" title="Customer & reservation" tag="Daily rental">
        <div className={s.fields}>
          <Field label="Customer" value="Maya Thomas" />
          <Field label="Mobile" value="+971 50 ••• 0142" />
          <Field label="Driving licence" value="DL •••• 5218" ok />
          <Field label="Identification" value="Emirates ID · Verified" ok />
          <Field label="Pickup" value="12 Dec 2026 · 10:00" />
          <Field label="Return" value="15 Dec 2026 · 10:00" />
          <Field label="Pickup branch" value="Dubai Marina" />
          <Field label="Return branch" value="Dubai Marina" />
        </div>
      </Card>,
      <>
        <figure className={s.vehicle}>
          <Image src="/rent360/ui/car.webp" alt="Silver Toyota Corolla at the rental branch" width={880} height={440} sizes="(min-width: 992px) 420px, 90vw" />
          <figcaption>Available</figcaption>
        </figure>
        <div className={s.inset}>
          <Card title="Toyota Corolla" tag="D 48216">
            <Row k="Rental period" v="3 days" />
            <Row k="Quotation total" v="AED 472.50" />
            <Row k="Advance payment" v="AED 150.00" tone="good" />
            <Toast title="Booking confirmed" sub="R360-1042 · 12 – 15 Dec 2026" />
          </Card>
        </div>
      </>,
    ],
  },
  agreement: {
    title: "Rental agreement",
    crumb: "Booking · R360-1042",
    nav: 1,
    panels: [
      <Card key="a" title="Maya Thomas" tag="Agreement · RA-1042">
        <p className={s.sub}>Toyota Corolla · D 48216 · Dubai Marina</p>
        <Row k="Rental period" v="12 – 15 Dec 2026" />
        <Row k="Base rate" v="AED 150 / day" />
        <Row k="Insurance" v="Standard cover" />
        <Row k="Mileage included" v="300 km" />
        <Row k="Excess distance" v="AED 1 / km" />
        <Row k="Return terms" v="Full tank · 10:00" />
      </Card>,
      <Card key="b" title="Payment & acceptance">
        <Row k="Agreed total" v="AED 472.50" />
        <Row k="Advance received" v="AED 150.00" tone="good" />
        <Row k="Refundable deposit" v="AED 1,000.00" />
        <p className={s.checkLine}>
          <i aria-hidden="true">
            <Check size={11} strokeWidth={3.5} />
          </i>
          I accept the rental terms.
        </p>
        <div className={s.signBox}>
          <small>Customer signature</small>
          <Signature />
        </div>
        <Toast title="Agreement signed" sub="RA-1042.pdf · Ready to download" />
      </Card>,
    ],
  },
  checkout: {
    title: "Vehicle check-out",
    crumb: "R360-1042 · D 48216",
    nav: 3,
    panels: [
      <Card key="a" title="Photo evidence" tag="4 / 4 saved">
        <div className={s.photos}>
          <Photo src="/rent360/ui/photo-front.webp" label="Front" alt="Front of the vehicle" />
          <Photo src="/rent360/ui/photo-rear.webp" label="Rear" alt="Rear of the vehicle" />
          <Photo src="/rent360/ui/photo-left.webp" label="Left" alt="Left side of the vehicle" />
          <Photo src="/rent360/ui/photo-right.webp" label="Right" alt="Right side of the vehicle" />
        </div>
        <div className={s.damage}>
          <svg viewBox="0 0 120 56" aria-hidden="true">
            <path d="M6 40h10a8 8 0 0 1 16 0h44a8 8 0 0 1 16 0h14c4 0 6-2 6-6v-6c0-4-3-6-8-7l-14-2-12-12c-2-2-4-3-8-3H42c-4 0-6 1-9 4L22 20l-10 2c-5 1-8 3-8 8v6c0 2 1 4 2 4Z" />
            <circle cx="24" cy="40" r="6" />
            <circle cx="84" cy="40" r="6" />
            <circle className={s.damageDot} cx="78" cy="26" r="4" />
          </svg>
          <p>
            <em>Existing</em>
            <b>1 scratch</b>
            <small>Left rear door · Minor</small>
          </p>
        </div>
      </Card>,
      <Card key="b" title="Condition & accessories">
        <ul className={s.checklist}>
          {["Tyres", "Headlights", "Brakes", "Air conditioning", "Spare wheel", "Tools & jack", "Interior", "Exterior noted"].map((c) => (
            <li key={c}>
              <i aria-hidden="true">
                <Check size={10} strokeWidth={3.5} />
              </i>
              {c}
            </li>
          ))}
        </ul>
        <div className={s.fields}>
          <Field label="Odometer" value="24,650 km" />
          <Field label="Fuel level" value="100%" />
        </div>
        <div className={s.signBox}>
          <small>Customer signature</small>
          <Signature />
        </div>
        <Toast title="Available → Rented" sub="Signed check-out report ready to print" />
      </Card>,
    ],
  },
  tracking: {
    title: "Live vehicle tracking",
    crumb: "14 Dec 2026 · Dubai",
    nav: 4,
    panels: [
      <figure key="a" className={s.map}>
        <Image src="/rent360/ui/map.webp" alt="Map of Dubai Marina with a geofence, the vehicle D 48216 and its route" width={1200} height={675} sizes="(min-width: 992px) 520px, 92vw" />
        <figcaption>Trip 04 · Marina to Downtown · 82.5 km</figcaption>
      </figure>,
      <Card key="b" title="Toyota Corolla" tag="Moving">
        <p className={s.sub}>D 48216 · Ignition on</p>
        <div className={s.pair}>
          <Tile label="Live speed" value="67 km/h" />
          <Tile label="Trip distance" value="82.45 km" />
        </div>
        <h5 className={s.listHead}>Driving alerts</h5>
        <p className={s.alert} data-tone="warn">
          <TriangleAlert size={15} aria-hidden="true" />
          <span>
            <b>Overspeed</b>
            <small>98 km/h · Limit 80 km/h</small>
          </span>
          <time>09:14</time>
        </p>
        <p className={s.alert}>
          <Info size={15} aria-hidden="true" />
          <span>
            <b>Geofence exit</b>
            <small>Left the permitted zone</small>
          </span>
          <time>06:42</time>
        </p>
      </Card>,
    ],
  },
  checkin: {
    title: "Vehicle check-in",
    crumb: "15 Dec 2026 · Dubai Marina",
    nav: 3,
    panels: [
      <Card key="a" title="Rear bumper" tag="D 48216">
        <div className={s.compare}>
          <Image src="/rent360/ui/bumper-out.webp" alt="Rear bumper at check-out on 12 December, undamaged" width={640} height={446} sizes="(min-width: 992px) 240px, 45vw" />
          <Image src="/rent360/ui/bumper-in.webp" alt="Rear bumper at check-in on 15 December with a new scuff circled" width={640} height={446} sizes="(min-width: 992px) 240px, 45vw" />
        </div>
        <div className={s.notes}>
          <p>
            <b>Existing scratch</b>
            <small>Left rear door · Unchanged</small>
          </p>
          <p data-tone="warn">
            <b>New scuff</b>
            <small>Pending review · No charge yet</small>
          </p>
        </div>
      </Card>,
      <Card key="b" title="Return readings">
        <Row k="Odometer" v="24,978 km" />
        <Row k="Distance driven" v="328 km" />
        <Row k="Fuel level" v="100% → 88%" />
        <Row k="Returned" v="11:00 · 1 h late" tone="warn" />
        <h5 className={s.listHead}>Additional charges · AED</h5>
        <Row k="28 excess km × AED 1" v="28.00" />
        <Row k="Fuel top-up" v="30.00" />
        <Row k="Late return" v="35.00" />
        <p className={s.cta}>Generate return report</p>
      </Card>,
    ],
  },
  invoice: {
    title: "Invoice & payment",
    crumb: "R360-1042 · Maya Thomas",
    nav: 5,
    panels: [
      <Card key="a" title="INV-1042" tag="15 Dec 2026 · AED">
        <Row k="Rental · 3 days × AED 150" v="450.00" />
        <Row k="Additional driver" v="45.00" />
        <Row k="Rental discount" v="−45.00" tone="good" />
        <Row k="Excess distance · 28 km" v="28.00" />
        <Row k="Fuel top-up" v="30.00" />
        <Row k="Late return · 1 hour" v="35.00" />
        <Row k="Damage · Under review" v="0.00" />
        <Row k="Traffic fines" v="0.00" />
        <Row k="VAT · 5% of AED 543.00" v="27.15" />
        <p className={s.total}>
          Invoice total <b>AED 570.15</b>
        </p>
      </Card>,
      <Card key="b" title="Payment details" tag="Part paid" tone="warn">
        <Row k="Invoice total" v="570.15" />
        <Row k="Advance received" v="−150.00" tone="good" />
        <Row k="Partial payment" v="−200.00" tone="good" />
        <p className={`${s.total} ${s.totalDark}`}>
          Balance due <b>AED 220.15</b>
        </p>
        <Row k="Security deposit · AED 1,000" v="Held" tone="strong" />
        <p className={s.cta}>Record payment · AED 220.15</p>
        <p className={s.actions}>
          <span>Print</span>
          <span>Download</span>
          <span>Share</span>
        </p>
      </Card>,
    ],
  },
  leasing: {
    title: "Corporate leasing",
    crumb: "Corporate booking · CL-2050",
    nav: 6,
    panels: [
      <Card key="a" title="Harbour Services LLC" tag="Corporate customer">
        <p className={s.docs}>
          {["Trade licence", "Company ID", "Signed PO"].map((d) => (
            <span key={d}>
              <Check size={11} strokeWidth={3.5} aria-hidden="true" /> {d}
            </span>
          ))}
        </p>
        <div className={s.fields}>
          <Field label="Vehicles requested" value="50 compact sedans" />
          <Field label="Contract term" value="24 months" />
          <Field label="Rate per vehicle" value="AED 1,850 / month" />
          <Field label="Recurring invoice" value="Monthly" />
        </div>
        <p className={`${s.total} ${s.totalDark}`}>
          Monthly rental <b>AED 92,500</b>
        </p>
      </Card>,
      <Card key="b" title="Bulk allocation" tag="50 / 50">
        <div className={s.allocation} role="img" aria-label="All 50 of 50 vehicles allocated">
          {Array.from({ length: 50 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <h5 className={s.listHead}>Approval workflow</h5>
        <Row k="Sales" v="Approved" tone="good" />
        <Row k="Operations" v="Approved" tone="good" />
        <Row k="Finance" v="Approved" tone="good" />
        <Toast title="Contract confirmed" sub="50 vehicles · Monthly billing active" />
      </Card>,
    ],
  },
  maintenance: {
    title: "Maintenance & renewals",
    crumb: "All branches · 15 Dec 2026",
    nav: 3,
    panels: [
      <div key="a" className={s.tiles}>
        <Tile label="Service due" value="12" note="Next 14 days" tone="good" />
        <Tile label="Overdue" value="3" note="Action needed" tone="warn" />
        <Tile label="Insurance" value="7" note="Renew within 30 days" tone="good" />
        <Tile label="Registration" value="5" note="Renew within 30 days" tone="good" />
      </div>,
      <Card key="b" title="Upcoming actions" tag="Automatic reminders on">
        <ul className={s.actionsList}>
          {[
            ["D 48216", "25,000 km service", "16 Dec · Marina", "Scheduled", ""],
            ["A 36120", "Brake inspection", "13 Dec · Airport", "Overdue", "warn"],
            ["K 48204", "Insurance renewal", "23 Dec · Deira", "Email sent", ""],
            ["J 39126", "Registration renewal", "02 Jan · Marina", "SMS sent", ""],
          ].map(([plate, task, due, status, tone]) => (
            <li key={plate}>
              <b>{plate}</b>
              <span>
                {task}
                <small>{due}</small>
              </span>
              <em data-tone={tone || undefined}>{status}</em>
            </li>
          ))}
        </ul>
      </Card>,
    ],
  },
  analytics: {
    title: "Business performance",
    crumb: "All branches · Dec 2026 to date",
    nav: 7,
    panels: [
      <>
        <div className={s.tiles}>
          <Tile label="Rental revenue" value="AED 648,000" />
          <Tile label="Operating profit" value="AED 162,000" tone="good" />
          <Tile label="Revenue per vehicle" value="AED 2,700" />
          <Tile label="Receivables" value="AED 42,850" />
        </div>
        <div className={s.inset}>
          <Card title="Bookings by branch" tag="Marina · Airport · Deira">
            <Bars />
          </Card>
        </div>
      </>,
      <Card key="b" title="Fleet utilisation">
        <div className={s.donutRow}>
          <div className={s.donut} role="img" aria-label="80 percent of the fleet on rent">
            <b>80%</b>
            <small>on rent</small>
          </div>
          <div className={s.legend}>
            <Row k="Rented" v="192" />
            <Row k="Available" v="40" />
            <Row k="Service" v="8" />
          </div>
        </div>
      </Card>,
    ],
  },
};

const NAV_ICONS = [LayoutGrid, FileText, CalendarCheck, Car, MapPin, CreditCard, Briefcase, BarChart3];

/**
 * One Rent360 screen. `focus` names the panel a journey step is about; the
 * other panel is dropped when the window is narrow, so a phone shows exactly
 * the part being described at full size.
 */
export default function Rent360Screen({ id, focus }: { id: ScreenId; focus?: 0 | 1 }) {
  const def = SCREENS[id];
  return (
    <div className={s.win}>
      <div className={s.bar}>
        <Image src="/rent360/rent360-wordmark.png" alt="Rent360" width={824} height={158} className={s.brand} />
        <span className={s.barMeta}>Rental operations</span>
        <span className={s.demo}>Demo data</span>
      </div>
      <div className={s.winBody}>
        <div className={s.sideRail} aria-hidden="true">
          {NAV_ICONS.map((Icon, i) => (
            <span key={i} data-on={i === def.nav}>
              <Icon size={15} />
            </span>
          ))}
        </div>
        <div className={s.content}>
          <div className={s.pageHead}>
            <h3>{def.title}</h3>
            <span>{def.crumb}</span>
          </div>
          <div className={s.panels}>
            {def.panels.map((p, i) => (
              <section key={i} className={`${s.card} ${focus !== undefined && focus !== i ? s.aux : ""}`}>
                {p}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
