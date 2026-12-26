"use client";

import Link from "@/components/ui/NavLink";
import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import { useTour } from "./Gate";
import s from "./Tour.module.css";

const mb = (bytes: number) => (bytes / 1_000_000).toFixed(1);

interface StartProps {
  /** The line under the button before it is pressed: how big the download is. */
  children: ReactNode;
  /** Where to read the same thing if the tour will not load. */
  fallbackHref: string;
  fallbackLabel: string;
}

/**
 * The start button and the one block under it. Before the press the block
 * says how big the download is; while the tour loads it says what has
 * arrived, in plain figures; if the load fails it says so and the button
 * offers another try.
 */
export default function Start({ children, fallbackHref, fallbackLabel }: StartProps) {
  const { phase, codeReady, model, start } = useTour();
  const loading = phase === "loading";
  const failed = phase === "failed";

  return (
    <div className={s.start}>
      <Button
        iconBefore="play"
        icon={null}
        aria-disabled={loading || undefined}
        onClick={() => {
          if (!loading) start();
        }}
      >
        {failed ? "Try again" : loading ? "Loading the 3D tour" : "Start the 3D tour"}
      </Button>

      <div className={s.status}>
        <p className={s.weight} data-on={!loading && !failed ? "" : undefined}>
          {children}
        </p>

        <ul className={`${s.progress} num`} data-on={loading ? "" : undefined} aria-hidden="true">
          <li>
            <span>3D code</span>
            <span>{codeReady ? "ready" : "loading"}</span>
          </li>
          <li>
            <span>Vehicle model</span>
            <span>
              {model.state === "ready"
                ? "ready"
                : model.state === "failed"
                  ? "not loaded, a simpler body stands in"
                  : `${mb(model.got)} of ${mb(model.total)} MB`}
            </span>
          </li>
        </ul>

        <p className={s.fail} data-on={failed ? "" : undefined}>
          The 3D tour did not load. Check the connection and try again, or read{" "}
          <Link href={fallbackHref}>{fallbackLabel}</Link> instead.
        </p>
      </div>
    </div>
  );
}
