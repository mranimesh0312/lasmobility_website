import type { CSSProperties } from "react";
import RoadLine from "@/components/art/RoadLine";
import Vehicle, { VEHICLE_UNITS } from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import type { Cell, Run } from "./types";
import s from "./RunStrip.module.css";

/** Numbers handed to the stylesheet as custom properties. */
function vars(values: Record<string, number>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([k, v]) => [`--${k}`, v])) as CSSProperties;
}

/** What wide screens draw for a cell: stretches, marks or a level. Phones read the words instead. */
function Drawn({ cell }: { cell: Cell }) {
  if (cell.level !== undefined) {
    return <span className={s.level} style={vars({ h: cell.level })} aria-hidden="true" />;
  }
  return (
    <span className={s.track} aria-hidden="true">
      {cell.bars?.map(([from, to]) => (
        <i key={`bar ${from}`} className={s.bar} style={vars({ from, to })} />
      ))}
      {cell.marks?.map((m) => (
        <i key={`mark ${m.at}`} className={s.mark} data-kind={m.kind ?? "reached"} style={vars({ at: m.at })} />
      ))}
    </span>
  );
}

/**
 * The main visual of an operation page: one run as the platform has it on
 * record. The road with the vehicle is the run itself; under it each lane
 * follows one kind of record across the stages, so a column reads as "what
 * was stored during this stage" and a row as "this record through the day".
 *
 * One set of markup serves both layouts. On a wide screen the stages are
 * columns and the lanes rows, with the stretches drawn. On a phone each
 * stage is a block with its records listed in words; nothing scrolls
 * sideways and nothing is drawn too small to read.
 */
export default function RunStrip({ run }: { run: Run }) {
  const stages = run.stages.length;
  return (
    <figure
      className={s.run}
      style={vars({ n: stages, lanes: run.lanes.length, units: VEHICLE_UNITS[run.vehicle], at: (run.parkedAt + 0.5) / stages })}
    >
      <figcaption className={s.cap}>
        <span className={s.capNames}>
          <span className={s.capTitle}>{run.title}</span>
          <span className={`num ${s.capContext}`}>{run.context}</span>
        </span>
        <span className="tag">Demo data</span>
      </figcaption>

      <div className={s.strip}>
        <RoadLine className={s.road}>
          <span className={s.parked}>
            <Vehicle kind={run.vehicle} scaled title={run.vehicleName} />
          </span>
        </RoadLine>

        <ul className={s.laneNames} aria-hidden="true">
          {run.lanes.map((lane) => (
            <li key={lane.label}>{lane.label}</li>
          ))}
        </ul>

        <ol className={s.stages}>
          {run.stages.map((stage, i) => (
            <li key={`${stage.time} ${stage.name}`} className={s.stage}>
              <p className={s.stageHead}>
                <span className={`num ${s.time}`}>{stage.time}</span>
                <span className={s.stageName}>{stage.name}</span>
                <span className={s.stageNote}>{stage.note}</span>
              </p>
              <dl className={s.cells}>
                {run.lanes.map((lane) => {
                  const cell = lane.cells[i] ?? {};
                  const empty = !cell.text && !cell.alert;
                  return (
                    <div key={lane.label} className={s.cell} data-empty={empty ? "" : undefined}>
                      <dt>{lane.label}</dt>
                      <dd>
                        <Drawn cell={cell} />
                        {cell.alert ? (
                          <span className="tag" data-kind={cell.alert.kind === "info" ? undefined : cell.alert.kind}>
                            <Icon name="alert" size={14} />
                            {cell.alert.label}
                          </span>
                        ) : null}
                        {cell.text ? <span className={`num ${s.cellText}`}>{cell.text}</span> : null}
                        {empty ? <span className="visually-hidden">Nothing recorded</span> : null}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </li>
          ))}
        </ol>
      </div>

      <p className={s.foot}>{run.foot}</p>
    </figure>
  );
}
