import Icon from "@/components/ui/Icon";
import s from "./OrgChart.module.css";

const BRANCHES = [
  { name: "North branch", vehicles: 64, people: 6 },
  { name: "West branch", vehicles: 38, people: 3 },
  { name: "South branch", vehicles: 51, people: 5 },
];

const TOTAL = BRANCHES.reduce((sum, b) => sum + b.vehicles, 0);

/** The four columns of the product's permission matrix. */
const ACTIONS = ["Read", "Write", "Update", "Delete"];

/** One example role. Module names stand for parts of the platform; the pattern of ticks is made up. */
const MODULES: { name: string; can: boolean[] }[] = [
  { name: "Live map", can: [true, false, false, false] },
  { name: "Trips and routes", can: [true, true, true, false] },
  { name: "Alerts", can: [true, false, true, false] },
  { name: "Reports", can: [true, false, false, false] },
  { name: "Maintenance", can: [false, false, false, false] },
];

/**
 * The enterprise page's main visual: how one organisation sits on the
 * platform. It reads from the outside in: the franchise (its own database and
 * branding), the company account, a vehicle group for each branch with its
 * sub-users, and one role's permissions module by module. Plain boxes and
 * straight connectors; the branch names and counts are an example.
 */
export default function OrgChart() {
  return (
    <figure className={s.org}>
      <figcaption className={s.cap}>
        <span className={s.capNames}>
          <span className={s.capTitle}>One organisation on the platform</span>
          <span className={`num ${s.capContext}`}>Three branches · {TOTAL} vehicles</span>
        </span>
        <span className="tag">Example</span>
      </figcaption>

      <div className={s.frame}>
        <div className={s.frameHead}>
          <p className={s.frameName}>
            <span className={s.kind}>Franchise</span>A separate copy of the platform
          </p>
          <ul className={s.traits}>
            <li>A database of its own</li>
            <li>Its own logo, theme and domain</li>
            <li>12 languages, Arabic set right to left</li>
          </ul>
        </div>

        <div className={s.tree}>
          <div className={s.account}>
            <p className={s.kind}>Company account</p>
            <p className={s.name}>Head office</p>
            <p className={`num ${s.what}`}>
              Sees all {TOTAL} vehicles. Sets alert rules for one vehicle group or for every vehicle.
            </p>
          </div>

          <ul className={s.branches}>
            {BRANCHES.map((b) => (
              <li key={b.name} className={s.branch}>
                <p className={s.kind}>Vehicle group</p>
                <p className={s.name}>{b.name}</p>
                <p className={`num ${s.what}`}>
                  {b.vehicles} vehicles. {b.people} sub-users, who see these vehicles and no others.
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.lower}>
          <div className={s.role}>
            <p className={s.kind}>Role, given to a sub-user</p>
            <p className={s.name}>Dispatcher</p>
            <table className={s.matrix}>
              <caption className="visually-hidden">What the dispatcher role may do in each module</caption>
              <thead>
                <tr>
                  <th scope="col">Module</th>
                  {ACTIONS.map((a) => (
                    <th key={a} scope="col">
                      {a}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MODULES.map((m) => (
                  <tr key={m.name}>
                    <th scope="row">{m.name}</th>
                    {m.can.map((yes, i) => (
                      <td key={ACTIONS[i]} data-yes={yes ? "" : undefined}>
                        {yes ? <Icon name="check" size={20} /> : <span className={s.no} aria-hidden="true" />}
                        <span className="visually-hidden">{yes ? "Yes" : "No"}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.special}>
              <Icon name="lock" size={18} />
              <span>Immobilize is a permission of its own. This role does not have it.</span>
            </p>
          </div>

          <dl className={s.base}>
            <div>
              <dt>Sign-in</dt>
              <dd>An authenticator app, or a one-time code by email or WhatsApp.</dd>
            </div>
            <div>
              <dt>Audit log</dt>
              <dd>What was changed or sent, by whom and when. Every immobilize command is logged.</dd>
            </div>
            <div>
              <dt>Reports</dt>
              <dd className="num">46 standard reports in nine categories. Any of them can go out by email on a schedule.</dd>
            </div>
          </dl>
        </div>
      </div>
    </figure>
  );
}
