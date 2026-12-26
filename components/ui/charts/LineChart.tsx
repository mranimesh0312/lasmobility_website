"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import s from "./charts.module.css";

export interface LinePoint {
  x: number;
  y: number;
}

export interface LineSeries {
  name: string;
  points: LinePoint[];
  /** "compare" draws a quiet dashed line: a plan, an average, last week. */
  kind?: "data" | "compare";
  /** A light wash under the line. */
  area?: boolean;
}

export interface LineEvent {
  x: number;
  label: string;
  /** warn and crit use the alert colours and a triangle marker. */
  kind?: "info" | "warn" | "crit";
}

interface LineChartProps {
  title: string;
  /** Shown beside the title, for example "Example data". */
  note?: string;
  series: LineSeries[];
  xTicks: { at: number; label: string }[];
  /** "clock" reads x as minutes after midnight. */
  xKind?: "clock" | "number";
  xUnit?: string;
  yTicks: number[];
  yUnit?: string;
  decimals?: number;
  events?: LineEvent[];
  /** An allowed range, shaded across the plot. */
  band?: { from: number; to: number; label: string };
  /** A limit drawn as a dashed line with its name and number. */
  limit?: { y: number; label: string };
  height?: number;
  /** Table view keeps every n-th point. */
  tableEvery?: number;
  /** Lets another view (a map, a list) drive or follow the cursor. */
  cursorX?: number | null;
  onCursor?: (x: number | null) => void;
  className?: string;
}

const clock = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;

function yAt(points: LinePoint[], x: number) {
  if (x <= points[0].x) return points[0].y;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (x <= b.x) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1);
  }
  return points[points.length - 1].y;
}

export default function LineChart({
  title,
  note,
  series,
  xTicks,
  xKind = "number",
  xUnit = "",
  yTicks,
  yUnit = "",
  decimals = 0,
  events = [],
  band,
  limit,
  height = 300,
  tableEvery = 1,
  cursorX,
  onCursor,
  className,
}: LineChartProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  /* The box's height is set in CSS (charts.module.css), so the space is held
     before any script runs. The drawing waits for the first measurement:
     drawn at a guessed width, its text would be scaled down on a phone for a
     moment and the box would change height. */
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [own, setOwn] = useState<number | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const next = { w: Math.max(280, Math.round(e.contentRect.width)), h: Math.round(e.contentRect.height) };
      setSize((cur) => (cur && cur.w === next.w && cur.h === next.h ? cur : next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const main = series[0].points;
  const w = size?.w ?? 680;
  const h = size?.h || height;
  const L = 48;
  const R = w - 14;
  const T = events.length ? 46 : 26;
  const B = h - 32;
  const x0 = main[0].x;
  const x1 = main[main.length - 1].x;
  const y0 = Math.min(...yTicks);
  const y1 = Math.max(...yTicks);
  const px = (x: number) => L + ((x - x0) / (x1 - x0 || 1)) * (R - L);
  const py = (y: number) => B - ((y - y0) / (y1 - y0 || 1)) * (B - T);
  const fmtY = (y: number) => `${y.toFixed(decimals)}${yUnit ? ` ${yUnit}` : ""}`;
  const fmtX = (x: number) => (xKind === "clock" ? clock(x) : `${Math.round(x * 10) / 10}${xUnit ? ` ${xUnit}` : ""}`);

  const paths = useMemo(
    () =>
      series.map((sr) => {
        const d = sr.points.map((p, i) => `${i ? "L" : "M"}${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`).join("");
        const last = sr.points[sr.points.length - 1];
        return { d, area: `${d}L${px(last.x).toFixed(1)} ${B}L${px(sr.points[0].x).toFixed(1)} ${B}Z` };
      }),
    // px and py depend only on these values
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, w, h, x0, x1, y0, y1]
  );

  const cursor = cursorX !== undefined ? cursorX : own;
  const setCursor = (x: number | null) => {
    if (cursorX === undefined) setOwn(x);
    onCursor?.(x);
  };

  const nearest = (x: number) => {
    let best = main[0];
    for (const p of main) if (Math.abs(p.x - x) < Math.abs(best.x - x)) best = p;
    return best.x;
  };

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - box.left - L) / (R - L);
    setCursor(nearest(x0 + Math.min(1, Math.max(0, ratio)) * (x1 - x0)));
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const at = cursor === null ? -1 : main.findIndex((p) => p.x === nearest(cursor));
    let next = at;
    if (e.key === "ArrowRight") next = Math.min(main.length - 1, at + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, at < 0 ? 0 : at - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = main.length - 1;
    else if (e.key === "Escape") {
      setCursor(null);
      return;
    } else return;
    e.preventDefault();
    setCursor(main[next].x);
  }

  const readout =
    cursor === null
      ? null
      : { x: cursor, rows: series.map((sr) => ({ name: sr.name, kind: sr.kind ?? "data", y: yAt(sr.points, cursor) })) };
  const tipLeft = readout ? Math.min(Math.max(px(readout.x), 92), w - 92) : 0;
  const tableRows = main.filter((_, i) => i % tableEvery === 0 || i === main.length - 1);

  return (
    <figure className={[s.figure, s.sized, className ?? ""].join(" ")} style={{ "--chart-h": `${height}px` } as CSSProperties}>
      <figcaption className={s.caption}>
        <span className={s.title}>{title}</span>
        {note ? <span className="tag">{note}</span> : null}
      </figcaption>

      {series.length > 1 ? (
        <ul className={s.legend}>
          {series.map((sr) => (
            <li key={sr.name}>
              <span className={s.key} data-kind={sr.kind ?? "data"} aria-hidden="true" />
              {sr.name}
            </li>
          ))}
        </ul>
      ) : null}

      <div
        ref={boxRef}
        className={s.plot}
        tabIndex={0}
        role="group"
        aria-label={`${title}. Use the left and right arrow keys to read values.`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setCursor(null)}
        onKeyDown={onKey}
        onBlur={() => setCursor(null)}
      >
        {size ? (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
          {band ? (
            <>
              <rect className={s.band} x={L} y={py(band.to)} width={R - L} height={py(band.from) - py(band.to)} />
              <text className={s.bandLabel} x={L + 8} y={py(band.to) + 18}>
                {band.label}
              </text>
            </>
          ) : null}

          {yTicks.map((t) => (
            <g key={t}>
              <line className={s.grid} x1={L} x2={R} y1={py(t)} y2={py(t)} />
              <text className={s.tick} x={L - 8} y={py(t) + 5} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          {yUnit ? (
            <text className={s.tick} x={0} y={12}>
              {yUnit}
            </text>
          ) : null}
          {xTicks.map((t, i) => (
            <text
              key={t.at}
              className={s.tick}
              x={px(t.at)}
              y={h - 8}
              textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
            >
              {t.label}
            </text>
          ))}

          {series.map((sr, i) => (
            <g key={sr.name}>
              {sr.area ? <path className={s.area} d={paths[i].area} /> : null}
              <path className={s.line} data-kind={sr.kind ?? "data"} d={paths[i].d} />
            </g>
          ))}

          {limit ? (
            <>
              <line className={s.limit} x1={L} x2={R} y1={py(limit.y)} y2={py(limit.y)} />
              <text className={s.limitLabel} x={R} y={py(limit.y) - 7} textAnchor="end">
                {limit.label}
              </text>
            </>
          ) : null}

          {events.map((ev) => {
            const cx = px(ev.x);
            const cy = py(yAt(main, ev.x));
            const kind = ev.kind ?? "info";
            const anchor = cx < L + 70 ? "start" : cx > R - 70 ? "end" : "middle";
            return (
              <g key={`${ev.x}-${ev.label}`}>
                {kind === "info" ? (
                  <circle className={s.event} data-kind={kind} cx={cx} cy={cy} r={6} />
                ) : (
                  <path className={s.event} data-kind={kind} d={`M${cx} ${cy - 8}L${cx + 8} ${cy + 6}H${cx - 8}Z`} />
                )}
                <text className={s.eventLabel} x={cx} y={cy - 16} textAnchor={anchor}>
                  {ev.label}
                </text>
              </g>
            );
          })}

          {readout ? (
            <g>
              <line className={s.cross} x1={px(readout.x)} x2={px(readout.x)} y1={T} y2={B} />
              {readout.rows.map((r) => (
                <circle key={r.name} className={s.dot} data-kind={r.kind} cx={px(readout.x)} cy={py(r.y)} r={5} />
              ))}
            </g>
          ) : null}
        </svg>
        ) : null}

        {readout ? (
          <div className={s.tip} style={{ left: tipLeft }}>
            <span className={s.tipX}>{fmtX(readout.x)}</span>
            {readout.rows.map((r) => (
              <span key={r.name} className={s.tipRow}>
                <span className={s.key} data-kind={r.kind} aria-hidden="true" />
                <strong>{fmtY(r.y)}</strong>
                {series.length > 1 ? <span>{r.name}</span> : null}
              </span>
            ))}
          </div>
        ) : null}
        <p className="visually-hidden" aria-live="polite">
          {readout ? `${fmtX(readout.x)}: ${readout.rows.map((r) => `${r.name} ${fmtY(r.y)}`).join(", ")}` : ""}
        </p>
      </div>

      <details className={s.asTable}>
        <summary>Show these numbers as a table</summary>
        <div className={s.tableScroll} tabIndex={0} role="region" aria-label={`${title}, table`}>
          <table>
            <thead>
              <tr>
                <th scope="col">{xKind === "clock" ? "Time" : xUnit || "Point"}</th>
                {series.map((sr) => (
                  <th scope="col" key={sr.name}>
                    {sr.name}
                    {yUnit ? ` (${yUnit})` : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((p) => (
                <tr key={p.x}>
                  <th scope="row">{xKind === "clock" ? clock(p.x) : Math.round(p.x * 10) / 10}</th>
                  {series.map((sr) => (
                    <td key={sr.name}>{yAt(sr.points, p.x).toFixed(decimals)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {events.length ? (
          <ul className={s.eventList}>
            {events.map((ev) => (
              <li key={`${ev.x}-${ev.label}`}>
                {fmtX(ev.x)}: {ev.label}
              </li>
            ))}
          </ul>
        ) : null}
      </details>
    </figure>
  );
}
