import Need from "@/components/ui/Need";
import s from "./AlertRuleTypes.module.css";

/**
 * The 23 alert types, grouped by what they watch. The names are the ones on
 * the checked list (V2-PLAN.md, section 5). A ruled list under "how it
 * works" on the alerts page.
 *
 * Not every type is written as an alert rule. The product's rule form does
 * not offer the geofence or fuel types: the geofence engine raises the
 * first, and fuel monitoring the second. Those rows say where the alert
 * comes from, so the list never suggests that all 23 are made in one form.
 * The rows written as rules come first.
 *
 * High engine temperature is not on the list. The product names the type,
 * but its rule form calls it "future-ready" and hides it, and no other screen
 * switches it on, so a customer cannot use it today. A gap marker under the
 * list asks the business when it can be added.
 */
const GROUPS: { name: string; types: string[]; where?: string }[] = [
  { name: "Driving", types: ["Overspeed", "Idle", "Harsh braking", "Harsh acceleration", "Harsh cornering"] },
  {
    name: "Ignition and power",
    types: ["Ignition on", "Ignition off", "Power connected", "Power disconnected", "Low vehicle battery", "Low device battery"],
  },
  { name: "The tracker", types: ["Device online", "Device offline", "No GPS"] },
  { name: "Help and security", types: ["SOS", "Panic button", "Tow"] },
  {
    name: "Places",
    types: ["Geofence enter", "Geofence exit"],
    where: "Switched on at the geofence, not written as a rule.",
  },
  {
    name: "Fuel",
    types: ["Low fuel", "Refuelling", "Fuel theft", "Fuel sensor unavailable"],
    where: "Raised by fuel monitoring, for vehicles set up with a fuel sensor.",
  },
];

export default function AlertRuleTypes() {
  return (
    <div className={s.types}>
      <h3 className={s.title}>The 23 alert types</h3>
      <p className={s.intro}>
        Most are written as alert rules, like the one in the demo. Where a type comes from somewhere else, its row says
        so.
      </p>
      <dl className={s.list}>
        {GROUPS.map((group) => (
          <div key={group.name} className={s.row}>
            <dt>{group.name}</dt>
            <dd>
              {group.types.map((type, i) => (
                <span key={type}>
                  <span className={s.type}>{type}</span>
                  {i < group.types.length - 1 ? ", " : null}
                </span>
              ))}
              {group.where ? <span className={s.where}>{group.where}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      <Need>
        a high engine temperature alert is named in the product, but its rule form marks it &ldquo;future-ready&rdquo; and
        hides it. Say when customers can switch it on, and it joins this list as the 24th type
      </Need>
    </div>
  );
}
