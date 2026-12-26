import { BarList, type BarRow } from "@/components/ui/charts/Figures";
import Screen from "./Screen";
import s from "./DriverScores.module.css";

/** Lowest score first: the scorecard counts events against distance, so lower is better. */
const DRIVERS: BarRow[] = [
  { label: "V. Chauhan", value: 0.6, display: "0.6", state: "ok", stateLabel: "Green" },
  { label: "A. Mehra", value: 0.9, display: "0.9", state: "ok", stateLabel: "Green" },
  { label: "S. Pillai", value: 1.8, display: "1.8", state: "warn", stateLabel: "Amber" },
  { label: "R. Dogra", value: 2.7, display: "2.7", state: "warn", stateLabel: "Amber" },
  { label: "T. Lobo", value: 3.9, display: "3.9", state: "crit", stateLabel: "Red" },
];

/** Corporate mobility: the driver scorecard for the staff routes. */
export default function DriverScores() {
  return (
    <Screen title="Driver scorecard" context="Staff routes, last 30 days">
      <p className={s.note}>Overspeed and harsh events per 100 km. A lower score is better.</p>
      <BarList rows={DRIVERS} max={5} label="Driver scores, best first" />
    </Screen>
  );
}
