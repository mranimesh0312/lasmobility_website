import type { CSSProperties, ReactNode } from "react";
import { R } from "./data";
import c from "./screens.module.css";

interface ShotProps {
  /** Read aloud in place of the drawing: what the screen shows. */
  label: string;
  /** The product page's name, as its breadcrumb prints it. */
  page: string;
  /** Buttons in the page header. A leading "*" marks the main one. */
  actions?: string[];
  /** Design width in em. A larger number fits more and draws it smaller. */
  w?: number;
  /** A drawer that slides over the page. The page is then dimmed under it. */
  drawer?: ReactNode;
  children: ReactNode;
}

/**
 * The frame every drawn product screen sits in: the product's page header
 * and the page under it. To assistive technology it is one picture with a
 * description; the text inside is the product's wording, not the site's.
 */
export default function Shot({ label, page, actions, w, drawer, children }: ShotProps) {
  const under = drawer ? c.under : "";
  return (
    <div className={c.screen} data-tone="white" role="img" aria-label={label}>
      <div className={c.canvas} style={w ? ({ "--w": w } as CSSProperties) : undefined}>
        <p className={`${c.bar} ${under}`}>
          <span className={c.crumb}>Rental</span>
          <b>{page}</b>
          {actions ? (
            <span className={c.acts}>
              {actions.map((a) => (
                <Btn key={a}>{a}</Btn>
              ))}
            </span>
          ) : null}
        </p>
        <div className={`${c.page} ${under}`}>{children}</div>
        {drawer ? (
          <>
            <span className={c.mask} />
            {drawer}
          </>
        ) : null}
      </div>
    </div>
  );
}

/** A product button. Text starting with "*" is the main action. */
export function Btn({ children }: { children: string }) {
  const main = children.startsWith("*");
  return (
    <span className={c.btn} data-kind={main ? "primary" : undefined}>
      {main ? children.slice(1) : children}
    </span>
  );
}

interface BookingTopProps {
  /** Booking status chip: its tone and the product's label. */
  status: ["reserved" | "rent" | "returned", string];
  /** Money status chip. */
  money: ["plain" | "ok", string];
  agreement?: boolean;
  /** Left out under a drawer, which covers them. */
  actions?: string[];
  kpis: Kpi[];
}

interface Kpi {
  label: string;
  value: string;
  sub?: string;
  tone?: "due" | "clear";
}

/** The top of the product's booking page: its header card and the four money tiles. */
export function BookingTop({ status, money, agreement, actions, kpis }: BookingTopProps) {
  return (
    <>
      <div className={`${c.card} ${c.bkHead}`}>
        <div className={c.bkId}>
          <p className={c.bkTitle}>
            <b className={c.mono}>{R.booking}</b>
            <span className={c.chip} data-s={status[0]}>
              {status[1]}
            </span>
            <span className={c.chip} data-s={money[0]}>
              {money[1]}
            </span>
          </p>
          <p className={c.sub}>
            {agreement ? (
              <>
                Agreement <b className={c.mono}>{R.agreement}</b> &middot;{" "}
              </>
            ) : null}
            {R.plate} &middot; {R.customer} &middot; Daily billing
          </p>
        </div>
        {actions ? (
          <p className={c.actions}>
            {actions.map((a) => (
              <Btn key={a}>{a}</Btn>
            ))}
          </p>
        ) : null}
      </div>
      <div className={c.kpis}>
        {kpis.map((k) => (
          <p className={c.kpi} data-s={k.tone} key={k.label}>
            <span>{k.label}</span>
            <b>{k.value}</b>
            {k.sub ? <small>{k.sub}</small> : null}
          </p>
        ))}
      </div>
    </>
  );
}

/** The booking page's Rental card: the two ends of the rental and its readings. */
export function RentalCard({ from, to, rows }: { from: [string, string]; to: [string, string]; rows: [string, ReactNode][] }) {
  return (
    <div className={c.card}>
      <p className={c.h}>Rental</p>
      <div className={c.legs}>
        <p>
          <span>{from[0]}</span>
          <b>{from[1]}</b>
          <span>Branch counter</span>
        </p>
        <i />
        <p>
          <span>{to[0]}</span>
          <b>{to[1]}</b>
          <span>Branch counter</span>
        </p>
      </div>
      <dl className={c.kv}>
        {rows.map(([k, v]) => (
          <Row key={k} k={k} v={v} />
        ))}
      </dl>
    </div>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </>
  );
}

/** A labelled list in the product's two-column style. */
export function Kv({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className={c.kv}>
      {rows.map(([k, v]) => (
        <Row key={k} k={k} v={v} />
      ))}
    </dl>
  );
}

/** A form field: its label and the value typed into it. */
export function Field({ label, value, select, span, hint }: { label: string; value?: string; select?: boolean; span?: boolean; hint?: string }) {
  return (
    <p className={`${c.field} ${span ? c.span2 : ""}`}>
      <span>{label}</span>
      <b className={c.input} data-select={select ? "" : undefined}>
        {value ?? "\u00A0"}
      </b>
      {hint ? <span>{hint}</span> : null}
    </p>
  );
}
