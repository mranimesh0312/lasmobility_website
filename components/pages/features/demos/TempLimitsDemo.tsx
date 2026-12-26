"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Vehicle from "@/components/art/Vehicle";
import Button from "@/components/ui/Button";
import { PROBES, RUN, START, STEP } from "./TempLimitsDemoRun";
import s from "./TempLimitsDemo.module.css";

/**
 * One delivery run of a refrigerated truck, as three probes in its box
 * reported it. The visitor picks a probe and moves its minimum and maximum
 * with two real range inputs. The trace is redrawn against the new limits,
 * and the time in range, above, below and without data is counted again.
 *
 * What is modelled, as read in the product source:
 *   - each probe has its own minimum and maximum;
 *   - a reading above the maximum or below the minimum is outside its limits
 *     (a reading equal to a limit is inside);
 *   - a probe that sent nothing has no reading: the trace breaks, and that
 *     time is counted as no data, never as a temperature;
 *   - the minimum is always less than the maximum.
 * The platform names probes by number. Where each one sits in the box is this
 * demo's own detail.
 *
 * Nothing moves by itself, so there is no motion to switch off.
 */

const PLATE = "DL 1L AC 7782";

/** What a limit can be set to, in degrees Celsius, and the size of one step. */
const LOWEST = 0;
const HIGHEST = 12;
const HALF = 0.5;
/** The limits every probe starts with. */
const FIRST = { min: 2, max: 8 };

/* The drawing, in its own units: one across for a minute, ten down for a degree. */
const TOP_C = 14;
const BOTTOM_C = -2;
const W = RUN;
const H = (TOP_C - BOTTOM_C) * 10;
const RULES = [12, 8, 4, 0];

const yOf = (c: number) => Number(((TOP_C - c) * 10).toFixed(1));
const pctX = (minutes: number) => `${((minutes / RUN) * 100).toFixed(2)}%`;
const pctY = (c: number) => `${((yOf(c) / H) * 100).toFixed(2)}%`;

const HOURS = Array.from({ length: RUN / 60 + 1 }, (_, i) => {
  const at = i * 60;
  return { at, name: `${String(Math.floor((START + at) / 60)).padStart(2, "0")}:00` };
});

type Kind = "ok" | "above" | "below" | "none";

interface Limits {
  min: number;
  max: number;
}

interface Span {
  kind: Kind;
  from: number;
  to: number;
}

/** The trace of one probe: the line itself, and the two areas the red wedges are cut from. */
function shapesOf(readings: (number | null)[]) {
  /* A run is an unbroken row of readings. A probe that went silent ends one; its next reading starts another. */
  const runs: { from: number; to: number; points: string[] }[] = [];
  let open = false;
  for (let i = 0; i < readings.length; i++) {
    const c = readings[i];
    if (c === null) {
      open = false;
      continue;
    }
    if (!open) {
      runs.push({ from: i * STEP, to: i * STEP, points: [] });
      open = true;
    }
    const run = runs[runs.length - 1];
    run.to = i * STEP;
    run.points.push(`${i * STEP} ${yOf(c)}`);
  }
  return {
    line: runs.map((r) => `M${r.points.join("L")}`).join(""),
    /* From the trace down to the floor: what shows of it above the maximum is the wedge. */
    under: runs.map((r) => `M${r.from} ${H}L${r.points.join("L")}L${r.to} ${H}Z`).join(""),
    /* From the trace up to the ceiling: what shows of it below the minimum is the wedge. */
    over: runs.map((r) => `M${r.from} 0L${r.points.join("L")}L${r.to} 0Z`).join(""),
  };
}

const SHAPES = PROBES.map((p) => shapesOf(p.readings));

/** Each reading stands for the two minutes until the next one. */
function judge(readings: (number | null)[], { min, max }: Limits) {
  const minutes: Record<Kind, number> = { ok: 0, above: 0, below: 0, none: 0 };
  const spans: Span[] = [];
  for (let i = 0; i < readings.length - 1; i++) {
    const c = readings[i];
    const kind: Kind = c === null ? "none" : c > max ? "above" : c < min ? "below" : "ok";
    minutes[kind] += STEP;
    const last = spans[spans.length - 1];
    if (last && last.kind === kind) last.to += STEP;
    else spans.push({ kind, from: i * STEP, to: (i + 1) * STEP });
  }
  return { minutes, spans };
}

/** 34 min, 4 h 56 min. */
function short(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** The same, in words to be read aloud. */
function long(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hours = h ? `${h} ${h === 1 ? "hour" : "hours"}` : "";
  const mins = m || !h ? `${m} ${m === 1 ? "minute" : "minutes"}` : "";
  return [hours, mins].filter(Boolean).join(" ");
}

/** What a screen reader is told once the visitor has stopped moving a control. */
function verdict(name: string, { min, max }: Limits, minutes: Record<Kind, number>) {
  const outside = [
    minutes.above ? `above its maximum for ${long(minutes.above)}` : "",
    minutes.below ? `below its minimum for ${long(minutes.below)}` : "",
  ].filter(Boolean);
  const kept = outside.length
    ? `It was ${outside.join(" and ")}.`
    : `It stayed within them ${minutes.none ? "whenever it reported" : "for the whole run"}.`;
  const silent = minutes.none ? ` It sent no data for ${long(minutes.none)}.` : "";
  return `${name}, limits ${min.toFixed(1)} to ${max.toFixed(1)} degrees Celsius. ${kept}${silent}`;
}

type End = "min" | "max";

interface LimitProps {
  id: string;
  end: End;
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Told which limit is being worked on, so its line on the trace can stand out. */
  onHeld: (end: End | null) => void;
}

/** One limit: its name, its value, and a real range input to move it. */
function Limit({ id, end, label, value, onChange, onHeld }: LimitProps) {
  return (
    <div className={s.limit}>
      <label className={s.limitName} htmlFor={id}>
        {label}
      </label>
      <span className={`${s.limitValue} num`} aria-hidden="true">
        {value.toFixed(1)} °C
      </span>
      <input
        id={id}
        className={s.range}
        data-end={end}
        type="range"
        min={LOWEST}
        max={HIGHEST}
        step={HALF}
        value={value}
        aria-valuetext={`${value.toFixed(1)} degrees Celsius`}
        style={{ "--p": (value - LOWEST) / (HIGHEST - LOWEST) } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
        onFocus={() => onHeld(end)}
        onPointerDown={() => onHeld(end)}
        onBlur={() => onHeld(null)}
      />
    </div>
  );
}

const COUNTS: { kind: Kind; name: string }[] = [
  { kind: "ok", name: "In range" },
  { kind: "above", name: "Above maximum" },
  { kind: "below", name: "Below minimum" },
  { kind: "none", name: "No data" },
];

export default function TempLimitsDemo() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [probe, setProbe] = useState(0);
  /* Each probe keeps its own limits, as in the product. */
  const [limits, setLimits] = useState<Limits[]>(() => PROBES.map(() => ({ ...FIRST })));
  /* The limit whose slider is in use: its line on the trace is drawn heavier. */
  const [held, setHeld] = useState<End | null>(null);

  const { min, max } = limits[probe];
  const judged = limits.map((l, i) => judge(PROBES[i].readings, l));
  const now = judged[probe];
  const shapes = SHAPES[probe];
  const name = PROBES[probe].name;

  const change = (next: Partial<Limits>) =>
    setLimits((all) => all.map((l, i) => (i === probe ? { ...l, ...next } : l)));

  /* Said once the visitor has stopped: a slider already speaks its own value at every step. */
  const text = verdict(name, limits[probe], now.minutes);
  const [said, setSaid] = useState("");
  const loaded = useRef(false);
  useEffect(() => {
    if (!loaded.current) {
      loaded.current = true;
      return;
    }
    const timer = window.setTimeout(() => setSaid(text), 600);
    return () => window.clearTimeout(timer);
  }, [text]);

  return (
    <div className={s.demo}>
      <div className={s.who}>
        {/* The box from the side, rear at the left: three probes, the chosen one lit. */}
        <div className={s.box} aria-hidden="true">
          <Vehicle kind="reefer" />
          {PROBES.map((p, i) => (
            <span key={p.name} className={s.dot} data-on={i === probe || undefined} style={{ left: `${p.x}%` }} />
          ))}
        </div>
        <div className={s.what}>
          <h3 className={s.title}>
            Reefer <span className={`${s.plate} num`}>{PLATE}</span>
          </h3>
          <p className={`${s.sub} num`}>One run, 06:00 to 12:00</p>
        </div>
      </div>

      <div className={s.picker} role="radiogroup" aria-label="Probe to show">
        {PROBES.map((p, i) => {
          const m = judged[i].minutes;
          const mark = m.above || m.below ? "crit" : m.none ? "warn" : null;
          return (
            <label key={p.name} className={s.pick}>
              <input
                className={s.radio}
                type="radio"
                name={`${uid}-probe`}
                checked={i === probe}
                onChange={() => setProbe(i)}
              />
              <span className={s.pickBody}>
                <span className={s.pickName}>{p.name}</span>
                <span className={s.pickWhere}>{p.where}</span>
                {mark ? (
                  <span className={s.mark} data-kind={mark}>
                    <span className="visually-hidden">
                      {mark === "crit" ? ", outside its limits" : ", no data for part of the run"}
                    </span>
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>

      <div className={s.limits} role="group" aria-label={`Limits for ${name}`}>
        <p className={s.limitsFor}>
          Limits for <strong>{name}</strong>
        </p>
        <Limit
          id={`${uid}-min`}
          end="min"
          label="Minimum"
          value={min}
          onChange={(v) => change({ min: Math.min(v, max - HALF) })}
          onHeld={setHeld}
        />
        <Limit
          id={`${uid}-max`}
          end="max"
          label="Maximum"
          value={max}
          onChange={(v) => change({ max: Math.max(v, min + HALF) })}
          onHeld={setHeld}
        />
        <Button
          variant="quiet"
          size="sm"
          className={s.reset}
          onClick={() => setLimits(PROBES.map(() => ({ ...FIRST })))}
        >
          Reset limits
        </Button>
      </div>

      <div className={s.chart}>
        <div className={`${s.axis} num`} aria-hidden="true">
          <span className={s.unit}>°C</span>
          {RULES.map((c) => (
            <span key={c} className={s.axisMark} style={{ top: pctY(c) }}>
              {c}
            </span>
          ))}
        </div>

        {/* A drawing. What it shows is counted in the figures under it. */}
        <div
          className={s.plot}
          role="img"
          aria-label={`${name}: its temperature from 06:00 to 12:00, drawn against its minimum and maximum.`}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs>
              <clipPath id={`${uid}-hot`}>
                <rect x="0" y="0" width={W} height={yOf(max)} />
              </clipPath>
              <clipPath id={`${uid}-cold`}>
                <rect x="0" y={yOf(min)} width={W} height={H - yOf(min)} />
              </clipPath>
            </defs>

            <path className={s.rule} d={RULES.map((c) => `M0 ${yOf(c)}H${W}`).join("")} />
            <rect className={s.band} x="0" y={yOf(max)} width={W} height={yOf(min) - yOf(max)} />

            <g clipPath={`url(#${uid}-hot)`}>
              <path className={s.wedge} d={shapes.under} />
            </g>
            <g clipPath={`url(#${uid}-cold)`}>
              <path className={s.wedge} d={shapes.over} />
            </g>

            <path className={s.edge} data-held={held === "max" || undefined} d={`M0 ${yOf(max)}H${W}`} />
            <path className={s.edge} data-held={held === "min" || undefined} d={`M0 ${yOf(min)}H${W}`} />

            <path className={s.trace} d={shapes.line} />
            <g clipPath={`url(#${uid}-hot)`}>
              <path className={s.out} d={shapes.line} />
            </g>
            <g clipPath={`url(#${uid}-cold)`}>
              <path className={s.out} d={shapes.line} />
            </g>
          </svg>

          {/* Words and hatching are set in page pixels, so they keep their size on a phone. */}
          {now.spans
            .filter((sp) => sp.kind === "none")
            .map((sp) => (
              <span key={sp.from} className={s.gap} style={{ left: pctX(sp.from), width: pctX(sp.to - sp.from) }}>
                <span className={s.gapName}>No data</span>
              </span>
            ))}
          {/* On a narrow plot the name alone: the value is printed beside its slider. */}
          <span
            className={`${s.limitTag} num`}
            data-end="max"
            data-held={held === "max" || undefined}
            style={{ top: pctY(max) }}
          >
            Max<span className={s.tagValue}> {max.toFixed(1)} °C</span>
          </span>
          <span
            className={`${s.limitTag} num`}
            data-end="min"
            data-held={held === "min" || undefined}
            style={{ top: pctY(min) }}
          >
            Min<span className={s.tagValue}> {min.toFixed(1)} °C</span>
          </span>
        </div>

        {/* The run as one strip: in range, outside the limits, no data. */}
        <div className={s.ribbon} aria-hidden="true">
          {now.spans.map((sp) => (
            <span key={sp.from} data-kind={sp.kind} style={{ left: pctX(sp.from), width: pctX(sp.to - sp.from) }} />
          ))}
        </div>
        <div className={`${s.hours} num`} aria-hidden="true">
          {HOURS.map((h) => (
            <span key={h.at} style={{ left: pctX(h.at) }}>
              {h.name}
            </span>
          ))}
        </div>

        <dl className={`${s.counts} num`}>
          {COUNTS.map((c) => (
            <div key={c.kind} className={s.count} data-kind={c.kind} data-some={now.minutes[c.kind] > 0 || undefined}>
              <dt>
                <span className={s.key} aria-hidden="true" />
                {c.name}
              </dt>
              <dd>{short(now.minutes[c.kind])}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className={s.note}>
        The truck unloaded twice on this run, at about 07:30 and 10:50. Where a probe sent nothing, the time is counted
        as no data, never as a temperature.
      </p>

      <p className="visually-hidden" role="status" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
