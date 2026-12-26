"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Screen from "./Screen";
import s from "./SosAlerts.module.css";

interface Alert {
  id: string;
  kind: "Panic button" | "SOS";
  plate: string;
  time: string;
  driver: string;
  /** Acknowledged before the list was opened. Missing: still pending. */
  acknowledged?: boolean;
}

const ALERTS: Alert[] = [
  { id: "a3", kind: "Panic button", plate: "HR 26 AM 0921", time: "Today 11:34", driver: "K. Thomas" },
  { id: "a2", kind: "SOS", plate: "HR 26 AM 0917", time: "Today 08:12", driver: "P. Dahiya", acknowledged: true },
  { id: "a1", kind: "Panic button", plate: "HR 26 AM 0904", time: "Yesterday 21:47", driver: "M. Qureshi", acknowledged: true },
];

/**
 * Specialised fleets: the SOS and panic alerts list. It shows what the
 * product's list shows (type, vehicle, driver, time, and the counts at the
 * top). The one pending alert can be acknowledged; nothing is sent anywhere.
 */
export default function SosAlerts() {
  const [done, setDone] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const acted = useRef(false);

  // The button that was pressed leaves the page, so focus goes to the one that takes its place.
  useEffect(() => {
    if (acted.current) box.current?.querySelector<HTMLButtonElement>("[data-next]")?.focus();
  }, [done]);

  const set = (next: boolean) => {
    acted.current = true;
    setDone(next);
  };

  const alerts = ALERTS.map((a) => ({ ...a, acknowledged: a.acknowledged || done }));
  const pending = alerts.filter((a) => !a.acknowledged).length;

  return (
    <Screen title="SOS and panic alerts" context="All vehicles">
      <dl className={s.counts}>
        <div>
          <dt>Pending</dt>
          <dd className="num">{pending}</dd>
        </div>
        <div>
          <dt>Acknowledged</dt>
          <dd className="num">{alerts.length - pending}</dd>
        </div>
      </dl>

      <div ref={box}>
        <ul className={s.alerts}>
          {alerts.map((a) => (
            <li key={a.id} data-pending={a.acknowledged ? undefined : ""}>
              <p className={s.head}>
                <span className="tag" data-kind={a.acknowledged ? undefined : "crit"}>
                  {a.acknowledged ? null : <Icon name="alert" size={14} />}
                  {a.kind}
                </span>
                <span className={`num ${s.plate}`}>{a.plate}</span>
              </p>
              <p className={`num ${s.detail}`}>
                {a.time}. Driver: {a.driver}.
              </p>
              {a.acknowledged ? (
                <p className={s.state}>
                  <Icon name="check" size={16} />
                  Acknowledged
                </p>
              ) : (
                <Button size="sm" className={s.act} data-next="" onClick={() => set(true)}>
                  Acknowledge
                </Button>
              )}
            </li>
          ))}
        </ul>

        <div className={s.foot}>
          <p role="status" aria-live="polite" className={s.status}>
            {done ? "Alert from HR 26 AM 0921 acknowledged. Nothing is pending." : "One alert is waiting to be acknowledged."}
          </p>
          {done ? (
            <Button variant="quiet" size="sm" data-next="" onClick={() => set(false)}>
              Show it pending again
            </Button>
          ) : null}
        </div>
      </div>
    </Screen>
  );
}
