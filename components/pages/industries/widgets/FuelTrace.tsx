import LineChart from "@/components/ui/charts/LineChart";
import Icon from "@/components/ui/Icon";
import Screen from "./Screen";
import s from "./FuelTrace.module.css";

const at = (h: number, m: number) => h * 60 + m;

/** One truck's tank through the example day: a fill at the depot, a drop on a halt. */
const LEVEL = [
  { x: at(5, 40), y: 118 },
  { x: at(6, 0), y: 116 },
  { x: at(6, 28), y: 113 },
  { x: at(6, 40), y: 263 },
  { x: at(7, 30), y: 251 },
  { x: at(8, 20), y: 240 },
  { x: at(9, 15), y: 227 },
  { x: at(10, 10), y: 215 },
  { x: at(11, 5), y: 203 },
  { x: at(12, 0), y: 192 },
  { x: at(13, 5), y: 180 },
  { x: at(13, 10), y: 180 },
  { x: at(13, 22), y: 142 },
  { x: at(13, 50), y: 142 },
  { x: at(14, 40), y: 132 },
  { x: at(15, 30), y: 121 },
  { x: at(16, 25), y: 110 },
  { x: at(17, 0), y: 110 },
];

/** Logistics: the fuel screen for one truck, with a fill and a theft marked on the line. */
export default function FuelTrace() {
  return (
    <Screen title="Fuel" context="HR 63 D 4172">
      <LineChart
        title="Tank level through the day"
        series={[{ name: "Tank level", points: LEVEL, area: true }]}
        xKind="clock"
        xTicks={[
          { at: at(5, 40), label: "05:40" },
          { at: at(9, 30), label: "09:30" },
          { at: at(13, 15), label: "13:15" },
          { at: at(17, 0), label: "17:00" },
        ]}
        yTicks={[0, 100, 200, 300]}
        yUnit="L"
        events={[
          { x: at(6, 40), label: "Refuel 150 L", kind: "info" },
          { x: at(13, 22), label: "Fuel theft 38 L", kind: "crit" },
        ]}
        height={280}
      />

      <ul className={s.log} aria-label="Fuel events">
        <li>
          <span className={`num ${s.when}`}>06:40</span>
          <span className="tag">Refuelling</span>
          <span className={s.what}>
            <span className="num">150 L</span> at the depot pump
          </span>
        </li>
        <li>
          <span className={`num ${s.when}`}>13:22</span>
          <span className="tag" data-kind="crit">
            <Icon name="alert" size={14} />
            Fuel theft
          </span>
          <span className={s.what}>
            <span className="num">38 L</span> gone in 12 minutes, parked at a lay-by
          </span>
        </li>
      </ul>
    </Screen>
  );
}
