import { Stat } from "@/components/ui/charts/Figures";
import s from "./Numbers.module.css";

/** Every figure here is a count from the product's current release (see V2-PLAN.md, section 5). */
const FIGURES = [
  { value: "46", label: "standard reports", note: "In nine categories, with a builder for your own. Export to PDF, Excel, CSV or Word." },
  { value: "23", label: "alert types", note: "From overspeed and fuel theft to a panic button." },
  { value: "27", label: "vehicle types", note: "Cars and buses through to excavators and ambulances." },
  { value: "12", label: "languages", note: "Including Arabic, set right to left." },
];

export default function Numbers() {
  return (
    <section className={`section-tight ${s.numbers}`} data-tone="mist" aria-labelledby="numbers-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h2 id="numbers-title">What is in the product today.</h2>
          <p>Counted from the current release. No estimates and no customer figures.</p>
        </div>
        <ul className={s.stats}>
          {FIGURES.map((f) => (
            <li key={f.label}>
              <Stat value={f.value} label={f.label} note={f.note} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
