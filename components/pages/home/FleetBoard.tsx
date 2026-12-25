"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import s from "./FleetBoard.module.css";

function Waiting({ text }: { text: string }) {
  return (
    <div className={s.waiting}>
      <p>{text}</p>
    </div>
  );
}

/* The dashboard demo is large (its own screens, charts and map). None of it
   is downloaded until this section is about to come into view. */
const AppReplica = dynamic(() => import("@/components/replica/AppReplica"), {
  ssr: false,
  loading: () => <Waiting text="Loading the dashboard demo" />,
});

export default function FleetBoard() {
  const host = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReached(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`section ${s.board}`} data-tone="night" id="fleet-board" aria-labelledby="board-title">
      <div className="wrap">
        <div className={s.head}>
          <div className="intro">
            <h2 id="board-title">The fleet board.</h2>
            <p className="lead">The screens your team would work in: live map, alerts, trips, fuel, reports and the rental desk. This is a working copy, so click through it.</p>
          </div>
          <p className={s.note}>
            <span className="tag">Sample data</span>
            <span>No customer information is shown.</span>
          </p>
        </div>
      </div>

      <div className={s.host} ref={host}>
        {reached ? (
          <div className={s.legacy}>
            <AppReplica bare />
          </div>
        ) : (
          <Waiting text="The dashboard demo loads when you reach it" />
        )}
      </div>
    </section>
  );
}
