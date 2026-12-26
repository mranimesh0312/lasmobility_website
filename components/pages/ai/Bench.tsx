"use client";

import { useId, useState } from "react";
import Button from "@/components/ui/Button";
import BenchChart from "./BenchCharts";
import { CASES, type CaseId } from "./cases";
import s from "./Bench.module.css";

/**
 * The page's main visual: one reading followed to a decision.
 * Pick a case, see the reading, see the suggestion in the product's own
 * words, then make the decision yourself. Nothing here plays on its own, so
 * there is nothing to switch off for reduced motion.
 *
 * All four cases are in the page at once, stacked in the same place with only
 * the picked one shown. The bench therefore keeps the height of its tallest
 * case, and picking another never moves the page below it.
 */
export default function Bench() {
  const id = useId();
  const [caseId, setCaseId] = useState<CaseId>("fuel");
  /* Each case remembers its own decision, so going back shows what you chose. */
  const [chosen, setChosen] = useState<Partial<Record<CaseId, string>>>({});
  const [said, setSaid] = useState("");

  const decided = Boolean(chosen[caseId]);

  function pickCase(next: CaseId) {
    const to = CASES.find((k) => k.id === next) ?? CASES[0];
    setCaseId(next);
    setSaid(`${to.pick}. On ${to.screen}: ${to.row.title}.`);
  }

  /** Marks the one case that is shown; the others keep their space and nothing else. */
  const shown = (k: CaseId) => ({ "data-on": k === caseId ? "" : undefined, "aria-hidden": k === caseId ? undefined : true });

  return (
    <div className={s.bench}>
      <div className={s.picker} role="radiogroup" aria-label="Which reading to follow">
        {CASES.map((k) => (
          <label key={k.id} className={s.pick}>
            <input
              className="visually-hidden"
              type="radio"
              name={`${id}-case`}
              value={k.id}
              checked={caseId === k.id}
              onChange={() => pickCase(k.id)}
            />
            <span className={s.pickName}>{k.pick}</span>
            <span className={s.pickLine}>{k.pickLine}</span>
          </label>
        ))}
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">
        {said}
      </p>

      <div className={s.line}>
        {/* ---------- Reading in ---------- */}
        <div className={s.station}>
          <h3 className={s.stop}>Reading in</h3>
          <div className={s.stack}>
            {CASES.map((c) => (
              <div key={c.id} className={s.variant} {...shown(c.id)}>
                <p className={s.subject}>{c.subject}</p>
                <p className={s.figure}>
                  <span className={`${s.figValue} num`}>{c.figure.value}</span>
                  {c.figure.unit ? <span className={s.figUnit}>{c.figure.unit}</span> : null}
                  <span className={s.figLabel}>{c.figure.label}</span>
                </p>
                <BenchChart id={c.id} />
                <div className={s.compare}>
                  <h4>Compared with</h4>
                  <p>{c.compare}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Suggestion out ---------- */}
        <div className={s.station}>
          <h3 className={s.stop}>Suggestion out</h3>
          <div className={s.stack}>
            {CASES.map((c) => (
              <div key={c.id} className={s.variant} {...shown(c.id)}>
                <p className={s.subject}>A line on the {c.screen} screen</p>
                <div className={s.row}>
                  <div className={s.rowHead}>
                    <p className={s.rowTitle}>{c.row.title}</p>
                    <span className="tag" data-kind={c.row.level.kind}>
                      <span className="visually-hidden">{c.row.level.name}: </span>
                      {c.row.level.value}
                    </span>
                  </div>
                  <dl className={s.fields}>
                    {c.row.fields.map((f) => (
                      <div key={f.name} data-long={f.value.length > 28 || undefined}>
                        <dt>{f.name}</dt>
                        <dd>{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <p className={s.note}>The words are the product&apos;s own. The vehicle and the figures are demo data.</p>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- A person decides ---------- */}
        <div className={s.station} data-wait={decided ? undefined : ""} data-done={decided ? "" : undefined}>
          <h3 className={s.stop}>A person decides</h3>
          <div className={s.stack}>
            {CASES.map((c) => {
              const choice = c.choices.find((ch) => ch.id === chosen[c.id]);
              return (
                <div key={c.id} className={s.variant} {...shown(c.id)}>
                  <p className={s.ask} id={`${id}-${c.id}-ask`}>
                    You are the fleet manager. What happens next?
                  </p>
                  <div className={s.choices} role="group" aria-labelledby={`${id}-${c.id}-ask`}>
                    {c.choices.map((ch) => {
                      const on = choice?.id === ch.id;
                      return (
                        <Button
                          key={ch.id}
                          variant="secondary"
                          block
                          icon={on ? "check" : null}
                          className={s.choice}
                          aria-pressed={on}
                          onClick={() => setChosen((cur) => ({ ...cur, [c.id]: ch.id }))}
                        >
                          {ch.label}
                        </Button>
                      );
                    })}
                  </div>
                  <p className={s.outcome} data-done={choice ? "" : undefined} role="status" aria-live="polite">
                    {choice ? (
                      <>
                        <strong>You chose to {choice.said}.</strong> That is the next step, and a person takes it.
                      </>
                    ) : (
                      <>
                        <strong>Waiting for a person.</strong> Until someone chooses, the finding stays a line on a screen.
                      </>
                    )}
                  </p>
                </div>
              );
            })}
          </div>

          {/* The same before and after a choice: the product has done nothing. */}
          <div className={s.ledger}>
            <h4 id={`${id}-ledger`}>What the product did on its own</h4>
            <dl aria-labelledby={`${id}-ledger`}>
              <div>
                <dt>Commands to the vehicle</dt>
                <dd>None</dd>
              </div>
              <div>
                <dt>Messages to the driver</dt>
                <dd>None</dd>
              </div>
              <div>
                <dt>Settings changed</dt>
                <dd>None</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
