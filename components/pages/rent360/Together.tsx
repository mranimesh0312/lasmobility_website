import Link from "@/components/ui/NavLink";
import Icon from "@/components/ui/Icon";
import s from "./Together.module.css";

interface Row {
  title: string;
  text: string;
  href: string;
  link: string;
}

/* What a rented vehicle gains from being a tracked vehicle. Each row was read
   in the product: the booking page, its vehicle command and the inventory. */
const ROWS: Row[] = [
  {
    title: "The live reading sits on the booking",
    text: "Ignition, speed, odometer and fuel come from the tracker, and Track live opens the vehicle on the map. The same reading fills in the odometer at check-out and at return.",
    href: "/features/live-tracking",
    link: "Live tracking",
  },
  {
    title: "Alerts still apply",
    text: "A rental vehicle is a fleet vehicle first. The alert rules set for the fleet, such as speeding or leaving an area, keep watching it while a customer has it.",
    href: "/features/smart-alerts",
    link: "Smart alerts",
  },
  {
    title: "Immobilize from the booking",
    text: "If an immobilizer is fitted, the command is sent only once the vehicle has stopped. The platform refuses it while the vehicle is moving. It needs its own permission, and a rule can ask for approval first.",
    href: "/solutions#theft",
    link: "Theft and misuse",
  },
  {
    title: "Service and papers decide what can be rented",
    text: "A vehicle on a maintenance or damage hold is not offered for a booking. One with expired insurance or registration cannot be made available for rental at all.",
    href: "/solutions#paperwork",
    link: "Paperwork and downtime",
  },
];

/** Rental and tracking together: one short section, four rows. */
export default function Together() {
  return (
    <section className="section" data-tone="white" aria-labelledby="together-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="together-title">Rental and tracking together.</h2>
          <p className="lead">
            Rent360 runs on the same platform that tracks the fleet, so the desk and the vehicle share what they know.
          </p>
        </div>

        <ul className={s.rows}>
          {ROWS.map((row) => (
            <li className={s.row} key={row.title}>
              <h3>{row.title}</h3>
              <p>{row.text}</p>
              <Link className={s.link} href={row.href}>
                {row.link}
                <Icon name="arrow-right" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
