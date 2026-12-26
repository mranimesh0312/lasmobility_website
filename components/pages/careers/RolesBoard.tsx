"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Need from "@/components/ui/Need";
import { useApply } from "./ApplyContext";
import { ROLES, TEAMS, roleById, teamName, type Role, type TeamId } from "./roles";
import s from "./RolesBoard.module.css";

type Filter = TeamId | "all";

const TOTAL = ROLES.length;

const countIn = (team: TeamId) => ROLES.filter((r) => r.team === team).length;

/** The line above the list: how many roles it holds now. */
const summaryOf = (team: Filter) => (team === "all" ? `All ${TOTAL} roles` : `${countIn(team)} of ${TOTAL} roles, ${teamName(team)}`);

/** The id a role's row carries, and the fragment that links to it: /careers#role-<id>. */
const rowId = (id: string) => `role-${id}`;

/**
 * The page's main visual: every role in one ruled list, filtered by team with
 * one press, each row opening in place to the whole job description.
 *
 * All of the text is in the page from the start (a closed row is only hidden),
 * so a search engine and "find in page" reach every description.
 */
export default function RolesBoard() {
  const { applyFor } = useApply();
  const [team, setTeam] = useState<Filter>("all");
  const [open, setOpen] = useState<string[]>([]);
  /** A row to bring into view once it is on the page (after a link to it was followed). */
  const [jump, setJump] = useState<string | null>(null);
  const [said, setSaid] = useState("");

  const shown = team === "all" ? ROLES : ROLES.filter((r) => r.team === team);

  /* A link to one role (/careers#role-...) opens that role, whatever the filter says. */
  useEffect(() => {
    const follow = () => {
      const id = window.location.hash.replace(/^#role-/, "");
      const role = id !== window.location.hash ? roleById(id) : undefined;
      if (!role) return;
      setTeam((cur) => (cur === "all" || cur === role.team ? cur : "all"));
      setOpen((cur) => (cur.includes(role.id) ? cur : [...cur, role.id]));
      setJump(role.id);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);

  useEffect(() => {
    if (!jump) return;
    document.getElementById(rowId(jump))?.scrollIntoView({ block: "start" });
    setJump(null);
  }, [jump]);

  function toggle(id: string) {
    const opening = !open.includes(id);
    setOpen((cur) => (opening ? [...cur, id] : cur.filter((x) => x !== id)));
    /* The address follows the role just opened, so it can be copied and sent to someone. */
    const fragment = `#${rowId(id)}`;
    if (opening) window.history.replaceState(null, "", fragment);
    else if (window.location.hash === fragment) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }

  function pick(next: Filter) {
    setTeam(next);
    setSaid(next === "all" ? `Showing all ${TOTAL} roles.` : `Showing ${summaryOf(next)}.`);
  }

  return (
    <div className={s.board}>
      <div className={s.chips} role="group" aria-label="Show roles by team">
        <button type="button" className={s.chip} aria-pressed={team === "all"} onClick={() => pick("all")}>
          All{" "}
          <span className={`${s.chipCount} num`}>
            {TOTAL}
            <span className="visually-hidden"> roles</span>
          </span>
        </button>
        {TEAMS.map((t) => (
          <button key={t.id} type="button" className={s.chip} aria-pressed={team === t.id} onClick={() => pick(t.id)}>
            {t.name}{" "}
            <span className={`${s.chipCount} num`}>
              {countIn(t.id)}
              <span className="visually-hidden"> {countIn(t.id) === 1 ? "role" : "roles"}</span>
            </span>
          </button>
        ))}
      </div>

      <div className={s.summary}>
        <h2 className={`${s.count} num`} id="roles-title">
          {summaryOf(team)}
        </h2>
      </div>
      {/* Said aloud when the filter changes, never on arrival. */}
      <p className="visually-hidden" role="status" aria-live="polite">
        {said}
      </p>

      <div className={s.cols} aria-hidden="true">
        <span>Role</span>
        <span>Team</span>
        <span>Location</span>
        <span>Type</span>
      </div>

      <ul className={s.rows} aria-labelledby="roles-title">
        {shown.map((role) => (
          <RoleRow key={role.id} role={role} open={open.includes(role.id)} onToggle={() => toggle(role.id)} onApply={() => applyFor(role.id)} />
        ))}
      </ul>

      {/* At the foot of the list, so it never pushes the roles down the first screen. */}
      <p className={s.needLine}>
        <Need>confirm which roles are open today and their locations</Need>
      </p>
    </div>
  );
}

function RoleRow({ role, open, onToggle, onApply }: { role: Role; open: boolean; onToggle: () => void; onApply: () => void }) {
  const id = rowId(role.id);
  const panelId = `${id}-panel`;

  return (
    <li id={id} className={s.item} data-open={open ? "" : undefined}>
      <h3 className={s.rowHead}>
        <button type="button" className={s.row} aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          {/* The dash stays with the words before it, so a title that wraps never starts its second line with a dash. */}
          <span className={s.title}>{role.title.replace(" — ", "\u00a0— ")}</span>
          <span className={s.team}>
            <span className="visually-hidden">, team: </span>
            {teamName(role.team)}
          </span>
          <span className={s.where}>
            <span className={s.place}>
              <span className="visually-hidden">, location: </span>
              {role.location}
            </span>
            <span className={s.dot} aria-hidden="true">
              ·
            </span>
            <span className={s.type}>
              <span className="visually-hidden">, </span>
              {role.type}
            </span>
          </span>
          <span className={s.mark} aria-hidden="true">
            <Icon name={open ? "minus" : "plus"} size={20} />
          </span>
        </button>
      </h3>

      <div id={panelId} className={s.panel} hidden={!open}>
        <div className={s.job}>
          <h4>What the job is</h4>
          <p className={s.overview}>{role.overview}</p>
          <ul className={s.list} aria-label="What you would do">
            {role.responsibilities.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <div className={s.fit}>
          <h4>What we look for</h4>
          <p className={s.experience}>
            <span className={s.experienceName}>Experience</span> <span className="num">{role.experience}</span>
          </p>
          <ul className={s.list} aria-label="Required">
            {role.required.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <h4 className={s.nice}>Nice to have</h4>
          <ul className={s.list}>
            {role.preferred.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <div className={s.apply}>
            <Button icon="arrow-right" className={s.applyButton} onClick={onApply}>
              Apply for this role
            </Button>
          </div>
        </div>
      </div>
    </li>
  );
}
