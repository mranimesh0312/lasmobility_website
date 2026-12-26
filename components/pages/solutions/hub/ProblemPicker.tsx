"use client";

import Icon from "@/components/ui/Icon";
import JumpLink from "./JumpLink";
import { usePicked } from "./usePicked";
import s from "./ProblemPicker.module.css";

interface PickerRow {
  id: string;
  name: string;
  said: string;
}

/**
 * The page's main visual: five problems, each said the way it is said in a
 * transport office. Every row is a link to that problem's section, and the
 * row last picked stays marked.
 */
export default function ProblemPicker({ rows }: { rows: PickerRow[] }) {
  const picked = usePicked();
  return (
    <ul className={s.rows}>
      {rows.map((row) => {
        const on = picked === row.id;
        return (
          <li key={row.id}>
            <JumpLink className={s.row} to={row.id} current={on}>
              <span className={s.said}>{row.said}</span>
              <span className={s.name}>
                {row.name}
                {on ? <span className={s.mine}>Your pick</span> : null}
              </span>
              <span className={s.go} aria-hidden="true">
                <Icon name={on ? "check" : "arrow-down"} size={24} />
              </span>
            </JumpLink>
          </li>
        );
      })}
    </ul>
  );
}

/** "Your pick", printed beside a problem's name in its own section once it has been picked. */
export function PickedTag({ id }: { id: string }) {
  const picked = usePicked();
  if (picked !== id) return null;
  return (
    <span className="tag" data-kind="ok">
      <Icon name="check" size={14} />
      Your pick
    </span>
  );
}
