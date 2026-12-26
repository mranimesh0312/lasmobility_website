import type { CSSProperties } from "react";
import Shot, { Btn } from "./Shot";
import { R } from "./data";
import c from "./screens.module.css";

const DAYS: [string, number][] = [
  ["Mon", 4],
  ["Tue", 5],
  ["Wed", 6],
  ["Thu", 7],
  ["Fri", 8],
  ["Sat", 9],
  ["Sun", 10],
];

type Tone = "reserved" | "rent" | "quote";

interface Bar {
  s: Tone;
  /** Start and length, in percent of the seven days. */
  l: number;
  d: number;
  t: string;
  mark?: boolean;
}

/* Hours from Monday 00:00 over 168. The first row is the example rental:
   Tuesday 08:00 to Friday 18:00. The product labels a bar with the customer's
   name; here it carries the booking number instead, so no name is invented. */
const ROWS: { plate: string; model: string; bars: Bar[] }[] = [
  { plate: R.plate, model: R.model, bars: [{ s: "reserved", l: 19.05, d: 48.81, t: R.booking, mark: true }] },
  {
    plate: "HR 26 DK 4468",
    model: "Hatchback",
    bars: [
      { s: "rent", l: 0, d: 34.52, t: "RNT-000171" },
      { s: "quote", l: 62.5, d: 28.57, t: "RNT-000186" },
    ],
  },
  { plate: "HR 26 DL 0932", model: "Sedan", bars: [{ s: "reserved", l: 48.21, d: 28.57, t: "RNT-000182" }] },
  { plate: "HR 26 DL 0947", model: "Sedan", bars: [{ s: "rent", l: 0, d: 20.24, t: "RNT-000174" }] },
  { plate: "HR 26 DM 2210", model: "SUV", bars: [{ s: "rent", l: 0, d: 77.38, t: "RNT-000176" }] },
  { plate: "HR 26 DM 2214", model: "SUV", bars: [{ s: "reserved", l: 36.9, d: 57.14, t: "RNT-000180" }] },
  { plate: "HR 26 DN 7103", model: "MUV / MPV", bars: [{ s: "reserved", l: 76.19, d: 21.43, t: "RNT-000185" }] },
  { plate: "HR 26 DN 7118", model: "Van", bars: [] },
];

/* What the product prints as "Booked n% of the window": the bars that are not
   quotations, averaged over the rows. Worked out from the rows above. */
const BOOKED = Math.round(
  ROWS.reduce((sum, r) => sum + r.bars.filter((b) => b.s !== "quote").reduce((s, b) => s + b.d, 0), 0) / ROWS.length
);

/** Monday 11:40, the moment the reservation is confirmed. */
const NOW = 6.94;

/**
 * Rental Calendar: one row a vehicle, one bar a booking. Labels as in the
 * product's calendar (rental-calendar.component and its RENTAL_CALENDAR strings).
 */
export default function CalendarScreen() {
  return (
    <Shot
      page="Rental Calendar"
      actions={["Bookings", "*New booking"]}
      label={`Product screen: Rental Calendar, the week of Monday 4 to Sunday 10 January. A legend names five states: Quotation, Reserved, On rent, Overdue, Returned. ${ROWS.length} vehicles are listed, one row each, with their bookings drawn as bars across the days. The first row is ${R.model} ${R.plate}: a Reserved bar for booking ${R.booking} runs from Tuesday morning to Friday evening. The window is ${BOOKED} percent booked.`}
    >
      <div className={`${c.card} ${c.toolbar}`}>
        <span className={c.actions}>
          <Btn>&lsaquo;</Btn>
          <Btn>Today</Btn>
          <Btn>&rsaquo;</Btn>
        </span>
        <b>04 Jan &ndash; 10 Jan</b>
        <span className={c.seg}>
          <span data-on="">Week</span>
          <span>2 weeks</span>
          <span>Month</span>
        </span>
        <span className={c.legend}>
          <span>
            <i data-s="quote" />
            Quotation
          </span>
          <span>
            <i data-s="reserved" />
            Reserved
          </span>
          <span>
            <i data-s="rent" />
            On rent
          </span>
          <span>
            <i data-s="overdue" />
            Overdue
          </span>
          <span>
            <i data-s="returned" />
            Returned
          </span>
          <span>Booked {BOOKED}% of the window</span>
        </span>
      </div>

      <div className={`${c.card} ${c.board}`} style={{ "--now": NOW } as CSSProperties}>
        <div className={c.calHead}>
          <span>Vehicle</span>
          <div className={c.days}>
            {DAYS.map(([name, n]) => (
              <span key={n} data-off={n > 8 ? "" : undefined}>
                {name}
                <b>{n}</b>
              </span>
            ))}
          </div>
        </div>
        {ROWS.map((row) => (
          <div className={c.calRow} key={row.plate}>
            <p className={c.veh}>
              <b>{row.plate}</b>
              {row.model}
            </p>
            <div className={c.track}>
              {row.bars.map((b) => (
                <span
                  className={`${c.bk} ${b.mark ? c.mark : ""}`}
                  data-s={b.s}
                  style={{ "--l": b.l, "--d": b.d } as CSSProperties}
                  key={b.t}
                >
                  <span>{b.t}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Shot>
  );
}
