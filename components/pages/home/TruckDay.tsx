"use client";

import Link from "@/components/ui/NavLink";
import { useEffect, useRef, useState } from "react";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import { Meter } from "@/components/ui/charts/Figures";
import Icon from "@/components/ui/Icon";
import s from "./TruckDay.module.css";

interface Step {
  time: string;
  place: string;
  title: string;
  text: string;
  link: { href: string; label: string };
  speed: number;
  fuel: number;
  ignition: boolean;
  driver: string;
  alert?: { kind: "warn" | "crit"; label: string };
}

/**
 * One example day. The times and readings are made up; each event is a kind
 * the product records (V2-PLAN.md, section 5).
 */
const DAY: Step[] = [
  {
    time: "06:10",
    place: "Depot",
    title: "The driver taps their key.",
    text: "An iButton or RFID tag tells the platform who is driving. The trip, the fuel and the score now go under a name, not just a number plate.",
    link: { href: "/features/driver-identification", label: "Driver identification" },
    speed: 0,
    fuel: 46,
    ignition: true,
    driver: "R. Yadav",
  },
  {
    time: "07:35",
    place: "Highway",
    title: "Speed crosses the limit.",
    text: "An overspeed alert is raised. The event also counts against the driver's score, which is worked out per 100 km driven.",
    link: { href: "/features/driver-safety", label: "Driver safety" },
    speed: 92,
    fuel: 38,
    ignition: true,
    driver: "R. Yadav",
    alert: { kind: "warn", label: "Overspeed" },
  },
  {
    time: "09:50",
    place: "Fuel station",
    title: "The tank is filled.",
    text: "The tank probe sees the level rise and logs a refuel with its time and place, ready to check against the bill.",
    link: { href: "/features/fuel-monitoring", label: "Fuel monitoring" },
    speed: 0,
    fuel: 96,
    ignition: false,
    driver: "R. Yadav",
  },
  {
    time: "11:20",
    place: "Customer yard",
    title: "Arrival is logged without a phone call.",
    text: "The truck crosses the geofence drawn around the yard, and the checkpoint on its saved route is marked as reached.",
    link: { href: "/features/route-optimization", label: "Routes and checkpoints" },
    speed: 12,
    fuel: 84,
    ignition: true,
    driver: "R. Yadav",
  },
  {
    time: "13:40",
    place: "Lay-by",
    title: "Fuel leaves the tank with the engine off.",
    text: "The level drops while the ignition is off. That raises a fuel theft alert, with the time and the place it happened.",
    link: { href: "/features/smart-alerts", label: "Alerts" },
    speed: 0,
    fuel: 63,
    ignition: false,
    driver: "R. Yadav",
    alert: { kind: "crit", label: "Fuel theft" },
  },
  {
    time: "16:05",
    place: "Ring road",
    title: "The truck leaves its route.",
    text: "More than 300 metres from the saved route, it is flagged as off route. The replay shows where it turned off and when it came back.",
    link: { href: "/features/route-analytics", label: "Trips and replay" },
    speed: 48,
    fuel: 51,
    ignition: true,
    driver: "R. Yadav",
    alert: { kind: "warn", label: "Off route" },
  },
  {
    time: "19:30",
    place: "Depot",
    title: "The day closes itself.",
    text: "Each trip was detected automatically, from start to stop. The stoppage report and the driver's score for the day are already there. Nobody typed anything.",
    link: { href: "/features", label: "All features" },
    speed: 0,
    fuel: 34,
    ignition: false,
    driver: "R. Yadav",
  },
];

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const toClock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.round(m) % 60).padStart(2, "0")}`;

export default function TruckDay() {
  const [active, setActive] = useState(0);
  const [clock, setClock] = useState(toMinutes(DAY[0].time));
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const shown = useRef(toMinutes(DAY[0].time));

  // The step crossing the middle of the screen is the current one.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // The clock runs forward (or back) to the current step's time.
  useEffect(() => {
    const target = toMinutes(DAY[active].time);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = target;
      setClock(target);
      return;
    }
    const from = shown.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 700);
      const eased = 1 - Math.pow(1 - p, 3);
      shown.current = from + (target - from) * eased;
      setClock(shown.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const step = DAY[active];

  return (
    <section className="section" data-tone="night" aria-labelledby="day-title">
      <div className="wrap">
        <div className={`intro ${s.intro}`}>
          <h2 id="day-title">One truck, one day.</h2>
          <p className="lead">What the platform records as the truck from the picture above works a shift. An example: the times and readings are made up, the events are ones the product logs.</p>
        </div>

        <div className={s.grid}>
          {/* Stays in view while the day scrolls past. Decorative for screen readers: every fact is in the list. */}
          <div className={s.pin} aria-hidden="true">
            <div className={s.bar}>
              <span className={`${s.barClock} num`}>{toClock(clock)}</span>
              <Vehicle kind="truck" className={s.barTruck} />
              <span className={s.barState}>
                {step.alert ? (
                  <span className="tag" data-kind={step.alert.kind}>
                    <Icon name="alert" size={15} />
                    {step.alert.label}
                  </span>
                ) : (
                  <span className="num">{step.speed > 0 ? `${step.speed} km/h` : step.ignition ? "Engine on" : "Engine off"}</span>
                )}
              </span>
            </div>

            <div className={s.board}>
              <div className={s.boardTop}>
                <p className={`${s.clock} num`}>{toClock(clock)}</p>
                <p className={s.place}>
                  {step.place}
                  <span className="tag">Example day</span>
                </p>
              </div>
              <div className={s.scene}>
                <div className={s.flag} data-on={step.alert ? "" : undefined}>
                  {step.alert ? (
                    <span className="tag" data-kind={step.alert.kind}>
                      <Icon name="alert" size={16} />
                      {step.alert.label}
                    </span>
                  ) : null}
                </div>
                <RoadLine>
                  <Vehicle kind="truck" className={s.truck} />
                </RoadLine>
              </div>
              <dl className={s.readings}>
                <div>
                  <dt>Truck</dt>
                  <dd className="num">HR 55 AB 1021</dd>
                </div>
                <div>
                  <dt>Driver</dt>
                  <dd>{step.driver}</dd>
                </div>
                <div>
                  <dt>Speed</dt>
                  <dd className="num">{step.speed} km/h</dd>
                </div>
                <div>
                  <dt>Ignition</dt>
                  <dd>{step.ignition ? "On" : "Off"}</dd>
                </div>
              </dl>
              <Meter label="Fuel in the tank" value={step.fuel} max={100} display={`${step.fuel}%`} state={step.alert?.kind === "crit" ? "crit" : "ok"} />
            </div>
          </div>

          <ol className={s.steps}>
            {DAY.map((d, i) => (
              <li
                key={d.time}
                ref={(el) => {
                  items.current[i] = el;
                }}
                data-index={i}
                data-active={i === active ? "" : undefined}
                className={s.step}
              >
                <p className={s.when}>
                  <span className="num">{d.time}</span>
                  <span>{d.place}</span>
                  {d.alert ? (
                    <span className="tag" data-kind={d.alert.kind}>
                      {d.alert.label}
                    </span>
                  ) : null}
                </p>
                <h3>{d.title}</h3>
                <p className={s.text}>{d.text}</p>
                <Link className={s.link} href={d.link.href}>
                  {d.link.label}
                  <Icon name="arrow-right" size={18} />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
