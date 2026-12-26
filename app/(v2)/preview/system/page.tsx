import type { Metadata } from "next";
import Link from "@/components/ui/NavLink";
import { notFound } from "next/navigation";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import Logo from "@/components/brand/Logo";
import DemoButton from "@/components/shell/DemoButton";
import DemoCall from "@/components/shell/DemoCall";
import Button from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import Faq from "@/components/ui/Faq";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import Icon, { type IconName } from "@/components/ui/Icon";
import Tabs from "@/components/ui/Tabs";
import { BarList, Meter, Sparkline, Stat } from "@/components/ui/charts/Figures";
import LineChart from "@/components/ui/charts/LineChart";
import type { VehicleKind } from "@/data/site";
import s from "./preview.module.css";

export const metadata: Metadata = {
  title: "Design system preview",
  robots: { index: false, follow: false, nocache: true },
};

/* The standard LAS theme. Each chip is painted with the variable itself, so
   this sheet shows the mode the page is in; the value printed is the dark
   set's, with the light set's beside it where the two differ. */
const SWATCHES = [
  { name: "Page", token: "--bg-base", value: "#1F2329 / #F0F6FF", use: "Main surface" },
  { name: "Deep", token: "--bg-deep", value: "#191C21 / #E4EEF8", use: "Header, footer, deep bands" },
  { name: "Card", token: "--bg-card", value: "#2B3038 / #FFFFFF", use: "Raised surface" },
  { name: "Raised", token: "--bg-card-hover", value: "#363C45 / #F7FBFF", use: "The step above a card" },
  { name: "Accent", token: "--brand-primary", value: "#6CABAE / #0EA5A8", use: "Filled buttons, marks" },
  { name: "Accent strong", token: "--accent-strong", value: "#39787C / #087F83", use: "The accent band, white type on it" },
  { name: "Text", token: "--text-primary", value: "#E9ECF1 / #0B1628", use: "Running text" },
  { name: "Text, second", token: "--text-secondary", value: "#BAC1CC / #475569", use: "Supporting text" },
];

const ALERTS = [
  { name: "Warning", token: "--warning", value: "#C79B68 / #B07A3A", use: "Warnings" },
  { name: "Warning, light", token: "--warning-light", value: "#D9B98F / #C08C4E", use: "Warnings on raised surfaces" },
  { name: "Danger", token: "--danger", value: "#B97771 / #B4554E", use: "Critical" },
  { name: "Danger, light", token: "--danger-light", value: "#C68A84 / #C2665F", use: "Critical, as text" },
];

const KINDS: VehicleKind[] = ["car", "suv", "pickup", "van", "ambulance", "tipper", "schoolbus", "truck", "reefer", "tanker", "bus"];

const ICONS: IconName[] = [
  "arrow-right", "arrow-up-right", "arrow-down", "chevron-down", "chevron-right", "close", "menu", "plus", "minus", "check",
  "phone", "mail", "pin", "clock", "alert", "info", "lock", "unlock", "play", "pause", "chat", "send", "external", "locate",
  "download", "file", "linkedin", "instagram", "facebook",
];

interface TripRow {
  vehicle: string;
  driver: string;
  start: string;
  km: number;
  status: "Moving" | "Stopped" | "Offline";
}

const TRIPS: TripRow[] = [
  { vehicle: "HR 55 AB 1021", driver: "R. Yadav", start: "06:10", km: 184, status: "Moving" },
  { vehicle: "HR 26 CT 4410", driver: "S. Khan", start: "06:42", km: 96, status: "Stopped" },
  { vehicle: "DL 1L AC 7782", driver: "M. Singh", start: "07:05", km: 211, status: "Moving" },
  { vehicle: "UP 14 GT 3307", driver: "A. Verma", start: "05:50", km: 0, status: "Offline" },
];

const TRIP_COLUMNS: Column<TripRow>[] = [
  { key: "vehicle", label: "Vehicle", render: (r) => r.vehicle },
  { key: "driver", label: "Driver", render: (r) => r.driver },
  { key: "start", label: "First ignition", numeric: true, render: (r) => r.start },
  { key: "km", label: "Distance today", numeric: true, render: (r) => `${r.km} km` },
  {
    key: "status",
    label: "Status",
    render: (r) => (
      <span className="tag" data-kind={r.status === "Offline" ? "warn" : r.status === "Moving" ? "ok" : undefined}>
        {r.status}
      </span>
    ),
  },
];

/* Tank level through one day: a fill at 07:40 and a drop while parked at 14:10. */
const FUEL = [
  [360, 92], [390, 88], [420, 84], [450, 79], [460, 78], [470, 258], [500, 252], [540, 243], [600, 229], [660, 214], [720, 201],
  [780, 188], [840, 176], [850, 175], [860, 143], [900, 138], [960, 126], [1020, 113], [1080, 101], [1110, 96],
].map(([x, y]) => ({ x, y }));

const SPEED = [0, 22, 41, 48, 52, 61, 58, 72, 86, 79, 64, 55, 47, 38, 0, 0, 31, 49, 57, 62, 44, 20, 0].map((y, i) => ({ x: i * 4, y }));
const PLAN = [0, 30, 45, 50, 55, 60, 60, 60, 60, 60, 60, 55, 50, 40, 0, 0, 35, 50, 55, 60, 45, 20, 0].map((y, i) => ({ x: i * 4, y }));

export default function SystemPreview() {
  // A working sheet for whoever builds the site. It is made on a developer's
  // machine and on preview deployments, and answers "not found" on the live site.
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <>
      <section className="section-tight" data-tone="night">
        <div className="wrap">
          <p className="label">Private preview. Not indexed, not linked from the site.</p>
          <h1 className="display">LAS Mobility design system</h1>
          <p className="lead" style={{ marginTop: "1.5rem" }}>
            Every shared part of the new site on one page, with its states. The header, the phone bar and the footer on this page
            are the real ones.
          </p>
        </div>
      </section>

      <section className="section-tight" data-tone="white">
        <div className={`wrap ${s.stack}`}>
          <h2>Colour</h2>
          <ul className={s.swatches}>
            {SWATCHES.map((c) => (
              <li key={c.token}>
                <span className={s.chip} style={{ background: `var(${c.token})` }} />
                <strong>{c.name}</strong>
                <span className="num">{c.token}</span>
                <span className="num">{c.value}</span>
                <span className="soft">{c.use}</span>
              </li>
            ))}
          </ul>
          <h3>Alerts only</h3>
          <ul className={s.swatches}>
            {ALERTS.map((c) => (
              <li key={c.token}>
                <span className={s.chip} style={{ background: `var(${c.token})` }} />
                <strong>{c.name}</strong>
                <span className="num">{c.token}</span>
                <span className="num">{c.value}</span>
                <span className="soft">{c.use}</span>
              </li>
            ))}
          </ul>
          <h3>Surface tones</h3>
          <div className={s.tones}>
            {(["night", "ink", "teal", "mist", "white"] as const).map((t) => (
              <div key={t} data-tone={t} className={s.tone}>
                <strong>{t}</strong>
                <p>Body text on this surface.</p>
                <p className="soft">Secondary text.</p>
                <Button size="sm">Action</Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight" data-tone="night">
        <div className={`wrap ${s.stack}`}>
          <h2>Type</h2>
          <p className="soft">Archivo. Headings at 116% width and weight 700; body at normal width, 16 to 17 px.</p>
          <p className="display">Every vehicle, on one screen.</p>
          <h1>Heading one: follow a trip from gate to gate</h1>
          <h2>Heading two: fuel that is paid for but never burned</h2>
          <h3>Heading three: what the tracker reports</h3>
          <h4>Heading four: hardware needed</h4>
          <p className="lead">Lead paragraph. One or two sentences that say what the page is about in plain words.</p>
          <p className="measure">
            Body text. The tracker reports position, speed and ignition. The platform turns those reports into trips, stops and
            alerts, and keeps them so you can go back to any day. Prices in rupees print correctly: ₹1,250 per vehicle.
          </p>
          <p className="soft">Secondary text, for supporting detail.</p>
          <p>
            <span className="label" style={{ display: "inline" }}>A label above a heading</span>
          </p>
          <p>
            A marker for missing facts: <span className="need">[NEED: number of vehicles tracked today]</span>
          </p>
          <p>
            Tags: <span className="tag">Example data</span> <span className="tag" data-kind="ok">Live</span>{" "}
            <span className="tag" data-kind="warn">Planned</span> <span className="tag" data-kind="crit">Immobilized</span>
          </p>
        </div>
      </section>

      <section className="section-tight" data-tone="mist">
        <div className={`wrap ${s.stack}`}>
          <h2>Logo</h2>
          <p className="soft">Traced from the original artwork. One file for dark surfaces, one for light.</p>
          <div className={s.logos}>
            <div data-tone="night" className={s.logoBox}>
              <Logo reuse />
            </div>
            <div data-tone="white" className={s.logoBox}>
              <Logo on="light" />
            </div>
            <div data-tone="night" className={s.logoBox} data-mark="">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/las-mark.svg" alt="LAS Mobility icon" width={96} height={96} />
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight" data-tone="night">
        <div className={`wrap ${s.stack}`}>
          <h2>Buttons and links</h2>
          <div className={s.row}>
            <Button icon="arrow-right">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="quiet" icon="arrow-right">
              Quiet
            </Button>
            <Button variant="crit" iconBefore="lock">
              Immobilize
            </Button>
          </div>
          <div className={s.row}>
            <Button size="sm">Small primary</Button>
            <Button size="sm" variant="secondary">
              Small secondary
            </Button>
            <Button loading>Sending</Button>
            <Button disabled>Disabled</Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
          </div>
          <div className={s.row}>
            <DemoButton source="preview" />
            <Button href="/features" variant="secondary" icon="arrow-right">
              A link styled as a button
            </Button>
            <Link href="/features">A plain text link</Link>
          </div>
          <p className="soft">Hover, press and tab through them. The focus ring is the same everywhere.</p>
        </div>
      </section>

      <section className="section-tight" data-tone="white">
        <div className={`wrap ${s.stack}`}>
          <h2>Buttons on a light surface</h2>
          <div className={s.row}>
            <Button icon="arrow-right">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="quiet" icon="arrow-right">
              Quiet
            </Button>
            <Button variant="crit" iconBefore="lock">
              Immobilize
            </Button>
            <Button loading>Sending</Button>
            <Button disabled>Disabled</Button>
          </div>

          <h2 style={{ marginTop: "3rem" }}>Form fields</h2>
          <div className={s.fields}>
            <TextField label="Name" name="p-name" placeholder="Empty" />
            <TextField label="Phone" name="p-phone" hint="With country code." defaultValue="+91 98765 43210" />
            <TextField
              label="Work email"
              name="p-email"
              defaultValue="name@company"
              error="Enter an email address, for example name@company.com."
            />
            <SelectField label="Fleet size" name="p-fleet" placeholder="Choose one" defaultValue="">
              <option>1 to 5 vehicles</option>
              <option>6 to 25 vehicles</option>
            </SelectField>
            <TextField label="Disabled" name="p-dis" defaultValue="Cannot be changed" disabled />
            <TextAreaField label="Message" name="p-msg" optional placeholder="Anything we should know before the call" />
          </div>
        </div>
      </section>

      <section className="section-tight" data-tone="night">
        <div className={`wrap ${s.stack}`}>
          <h2>Form fields on a dark surface</h2>
          <div className={s.fields}>
            <TextField label="Name" name="d-name" placeholder="Empty" />
            <TextField label="Work email" name="d-email" defaultValue="name@company" error="Enter an email address, for example name@company.com." />
            <SelectField label="Fleet size" name="d-fleet" placeholder="Choose one" defaultValue="">
              <option>1 to 5 vehicles</option>
            </SelectField>
          </div>

          <h2 style={{ marginTop: "3rem" }}>Tabs</h2>
          <Tabs
            label="Trip details"
            items={[
              { id: "summary", label: "Summary", content: <p className="measure">Arrow keys move between tabs. On a phone the tabs wrap onto a second row; they never scroll sideways.</p> },
              { id: "stops", label: "Stops", content: <p className="measure">Four stops, 52 minutes parked in total.</p> },
              { id: "alerts", label: "Alerts", content: <p className="measure">One overspeed alert at 11:32.</p> },
              { id: "video", label: "Video", content: null, disabled: true },
            ]}
          />

          <h2 style={{ marginTop: "3rem" }}>Questions</h2>
          <Faq
            name="preview-faq"
            items={[
              { q: "Which trackers work with LAS Mobility?", a: "Teltonika (Codec 8 and 8E), Concox GT06 and Galileosky trackers are supported today." },
              { q: "Can a vehicle be immobilized while it is moving?", a: "No. The platform refuses the command while the vehicle is moving with the ignition on." },
              { q: "How do alerts reach me?", a: "In the web app and the mobile app. Automation rules can also send an email or call a webhook." },
            ]}
          />
        </div>
      </section>

      <section className="section-tight" data-tone="white">
        <div className={`wrap ${s.stack}`}>
          <h2>Tables</h2>
          <DataTable caption="Vehicles today" note="Example data" columns={TRIP_COLUMNS} rows={TRIPS} rowKey={(r) => r.vehicle} />
          <div className={s.two}>
            <DataTable caption="Loading" columns={TRIP_COLUMNS.slice(0, 3)} rows={[]} rowKey={(r) => r.vehicle} state="loading" />
            <div className={s.stack}>
              <DataTable caption="Empty" columns={TRIP_COLUMNS.slice(0, 3)} rows={[]} rowKey={(r) => r.vehicle} emptyText="No trips on this day." />
              <DataTable
                caption="Error"
                columns={TRIP_COLUMNS.slice(0, 3)}
                rows={[]}
                rowKey={(r) => r.vehicle}
                state="error"
                errorText="Trips could not be loaded."
                errorAction={
                  <Button size="sm" variant="secondary">
                    Try again
                  </Button>
                }
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight" data-tone="night">
        <div className={`wrap ${s.stack}`}>
          <h2>Charts and figures</h2>
          <p className="soft measure">
            One data colour per chart. A second line is dashed and named. Alerts use amber or red with a triangle and a label. Every
            chart has a table view and reads out under the keyboard.
          </p>
          <div className={s.two}>
            <LineChart
              title="Tank level, HR 55 AB 1021"
              note="Example data"
              series={[{ name: "Fuel in tank", points: FUEL, area: true }]}
              xKind="clock"
              xTicks={[{ at: 360, label: "06:00" }, { at: 600, label: "10:00" }, { at: 840, label: "14:00" }, { at: 1110, label: "18:30" }]}
              yTicks={[0, 100, 200, 300]}
              yUnit="L"
              events={[
                { x: 470, label: "Fill +180 L" },
                { x: 860, label: "Drop 32 L while parked", kind: "crit" },
              ]}
              tableEvery={2}
            />
            <LineChart
              title="Speed along the trip"
              note="Example data"
              series={[
                { name: "Driven", points: SPEED },
                { name: "Planned", points: PLAN, kind: "compare" },
              ]}
              xUnit="km"
              xTicks={[{ at: 0, label: "0 km" }, { at: 44, label: "44" }, { at: 88, label: "88 km" }]}
              yTicks={[0, 30, 60, 90]}
              yUnit="km/h"
              limit={{ y: 80, label: "Limit 80 km/h" }}
              events={[{ x: 32, label: "Overspeed", kind: "warn" }]}
            />
          </div>
          <div className={s.three}>
            <Stat value="46" label="Standard reports" note="PDF, Excel, CSV or Word. Emailed on a schedule if you want." />
            <Stat value="23" label="Alert types" note="From overspeed to a fuel drop while parked." />
            <Stat value="12" label="Languages" note="Including Hindi, Tamil, Kannada, Telugu and Arabic." />
          </div>
          <div className={s.two}>
            <BarList
              label="Driver scores this week"
              unit="/ 100"
              max={100}
              rows={[
                { label: "R. Yadav", value: 94, state: "ok", stateLabel: "Good" },
                { label: "M. Singh", value: 88, state: "ok", stateLabel: "Good" },
                { label: "S. Khan", value: 71, state: "warn", stateLabel: "Watch" },
                { label: "A. Verma", value: 52, state: "crit", stateLabel: "Act" },
              ]}
            />
            <div className={s.stack}>
              <Meter label="Fuel in tank" value={143} max={300} display="143 L of 300 L" />
              <Meter label="Cargo temperature" value={7.4} max={10} display="7.4 °C, limit 8 °C" state="warn" />
              <Meter label="Battery" value={11.2} max={14} display="11.2 V" state="crit" />
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <Sparkline values={[12, 14, 13, 17, 16, 19, 18, 22, 21, 24, 23, 27]} />
                <span className="soft">A trend beside a number</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight" data-tone="night">
        <div className={`wrap ${s.stack}`}>
          <h2>Vehicles and the road</h2>
          <p className="soft measure">Eleven side elevations, all to one scale, drawn in the palette. The road is the one from the logo.</p>
        </div>
        <RoadLine className={s.fleet}>
          {KINDS.map((k) => (
            <Vehicle key={k} kind={k} scaled />
          ))}
        </RoadLine>
      </section>

      <section className="section-tight" data-tone="mist">
        <div className={`wrap ${s.stack}`}>
          <h2>Vehicles on a light surface</h2>
          <div className={s.garage}>
            {KINDS.map((k) => (
              <figure key={k}>
                <Vehicle kind={k} />
                <figcaption>{k}</figcaption>
              </figure>
            ))}
          </div>
          <h2 style={{ marginTop: "3rem" }}>Icons</h2>
          <ul className={s.icons}>
            {ICONS.map((n) => (
              <li key={n}>
                <Icon name={n} size={24} />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DemoCall source="preview page" />
    </>
  );
}
