import type { CSSProperties, ReactNode } from "react";
import type { VehicleKind } from "@/data/site";
import s from "./Vehicle.module.css";

/**
 * Side elevations, all drawn to one scale: 1 unit = 4 cm, ground at y = 110.
 * A 12 m bus is 300 units long and a hatchback 108, so a row of these shows
 * true relative size. Palette colours only.
 */
const G = 110;

function Wheel({ x, r = 13 }: { x: number; r?: number }) {
  return (
    <g>
      <circle className={s.tyre} cx={x} cy={G - r} r={r} />
      <circle className={s.rim} cx={x} cy={G - r} r={r * 0.52} />
      <circle className={s.tyre} cx={x} cy={G - r} r={r * 0.17} />
    </g>
  );
}

/** Wheel housing cut into a body whose lower edge is at `y`. */
function Well({ x, r, y }: { x: number; r: number; y: number }) {
  const R = r + 3.2;
  const cy = G - r;
  const dy = cy - y;
  const dx = Math.sqrt(Math.max(R * R - dy * dy, 0));
  return <path className={s.well} d={`M${x - dx} ${y}A${R} ${R} 0 0 1 ${x + dx} ${y}Z`} />;
}

/** Cab-over truck cab. Drawn with its back wall at x = 0. */
function Cab({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path className={s.body} d="M0 92V38a5 5 0 0 1 5-5h32a8 8 0 0 1 7 4.100l15.500 27.400a12 12 0 0 1 1.500 5.900V92Z" />
      <path className={s.glass} d="M8 40h27.500a4 4 0 0 1 3.500 2l12 21.500H8Z" />
      <path className={s.seam} d="M25 40v50M8 70h17" />
      <rect className={s.frame} x="55" y="47" width="3" height="11" rx="1" />
      <rect className={s.lamp} x="56" y="76" width="5" height="6" rx="1" />
      <rect className={s.frame} x="50" y="88" width="16" height="8" rx="2" />
      <Well x={36} r={13} y={92} />
    </g>
  );
}

const ART: Record<VehicleKind, { w: number; label: string; draw: ReactNode }> = {
  truck: {
    w: 248,
    label: "Box truck",
    draw: (
      <>
        <rect className={s.mid} x="8" y="18" width="160" height="64" rx="1.500" />
        <path className={s.rib} d="M28 20v60M48 20v60M68 20v60M88 20v60M108 20v60M128 20v60M148 20v60" />
        <rect className={s.accent} x="8" y="68" width="160" height="5" />
        <rect className={s.frame} x="10" y="82" width="222" height="8" />
        <rect className={s.frame} x="6" y="88" width="6" height="12" />
        <rect className={s.tank} x="106" y="86" width="38" height="14" rx="4" />
        <Cab x={174} />
        <Wheel x={52} />
        <Wheel x={82} />
        <Wheel x={210} />
      </>
    ),
  },
  reefer: {
    w: 248,
    label: "Refrigerated truck",
    draw: (
      <>
        <rect className={s.box} x="8" y="18" width="158" height="64" rx="1.500" />
        <path className={s.seam} d="M60 20v60M112 20v60" />
        <rect className={s.accent} x="8" y="24" width="158" height="4" />
        <rect className={s.mid} x="166" y="20" width="13" height="28" rx="1.500" />
        <path className={s.seam} d="M169 26h7M169 31h7M169 36h7M169 41h7" />
        <rect className={s.frame} x="10" y="82" width="222" height="8" />
        <rect className={s.frame} x="6" y="88" width="6" height="12" />
        <rect className={s.tank} x="106" y="86" width="38" height="14" rx="4" />
        <Cab x={174} />
        <Wheel x={52} />
        <Wheel x={82} />
        <Wheel x={210} />
      </>
    ),
  },
  tanker: {
    w: 248,
    label: "Tanker",
    draw: (
      <>
        <rect className={s.box} x="8" y="30" width="160" height="52" rx="26" />
        <path className={s.seam} d="M50 31v50M88 30v52M126 31v50" />
        <path className={s.frame} d="M40 26h16v5H40ZM80 26h16v5H80ZM120 26h16v5h-16Z" />
        <rect className={s.accent} x="22" y="54" width="132" height="4" />
        <rect className={s.frame} x="10" y="82" width="222" height="8" />
        <rect className={s.frame} x="6" y="88" width="6" height="12" />
        <Cab x={174} />
        <Wheel x={52} />
        <Wheel x={82} />
        <Wheel x={210} />
      </>
    ),
  },
  tipper: {
    w: 212,
    label: "Tipper",
    draw: (
      <>
        <path className={s.mid} d="M26 42q18-15 44-11 26-9 52 11Z" />
        <path className={s.box} d="M10 42h124V32h36v5h-30v7h-6v38H20Z" />
        <path className={s.rib} d="M40 44v36M64 44v36M88 44v36M112 44v36" />
        <rect className={s.frame} x="14" y="82" width="184" height="8" />
        <Cab x={138} />
        <Wheel x={46} r={14} />
        <Wheel x={78} r={14} />
        <Wheel x={174} />
      </>
    ),
  },
  bus: {
    w: 304,
    label: "Staff bus",
    draw: (
      <>
        <rect className={s.mid} x="96" y="22" width="96" height="7" rx="2" />
        <path className={s.body} d="M8 96V36a8 8 0 0 1 8-8h258a10 10 0 0 1 8.800 5.300l11 22a14 14 0 0 1 1.200 5.700V96Z" />
        <rect className={s.glass} x="18" y="40" width="226" height="22" rx="2" />
        <path className={s.pillar} d="M48 39v24M82 39v24M116 39v24M150 39v24M184 39v24M218 39v24" />
        <rect className={s.glass} x="250" y="40" width="22" height="50" rx="2" />
        <path className={s.pillar} d="M261 40v50" />
        <path className={s.glass} d="M277 40h4.500a4 4 0 0 1 3.600 2.200L294 60h-17Z" />
        <rect className={s.accent} x="8" y="70" width="236" height="4" />
        <path className={s.seam} d="M96 80v14M150 80v14M204 80v14" />
        <rect className={s.lamp} x="293" y="80" width="5" height="6" rx="1" />
        <Well x={62} r={13} y={96} />
        <Well x={238} r={13} y={96} />
        <Wheel x={62} />
        <Wheel x={238} />
      </>
    ),
  },
  schoolbus: {
    w: 232,
    label: "School bus",
    draw: (
      <>
        <rect className={s.mid} x="88" y="29" width="22" height="5" rx="1.500" />
        <path className={s.body} d="M8 96V40a6 6 0 0 1 6-6h196a6 6 0 0 1 5.300 3.200l8.500 16a12 12 0 0 1 1.200 5.300V96Z" />
        <path
          className={s.glass}
          d="M18 44h24v18H18ZM48 44h24v18H48ZM78 44h24v18H78ZM108 44h24v18h-24ZM138 44h24v18h-24ZM168 44h20v18h-20Z"
        />
        <path className={s.rail} d="M18 50h170M18 56h170" />
        <rect className={s.glass} x="194" y="44" width="14" height="46" rx="1.500" />
        <path className={s.glass} d="M212 44h1.500a3 3 0 0 1 2.600 1.600L222 58h-10Z" />
        <rect className={s.accent} x="8" y="68" width="182" height="3" />
        <rect className={s.accent} x="8" y="74" width="182" height="3" />
        <rect className={s.lamp} x="221" y="80" width="5" height="6" rx="1" />
        <Well x={54} r={12} y={96} />
        <Well x={184} r={12} y={96} />
        <Wheel x={54} r={12} />
        <Wheel x={184} r={12} />
      </>
    ),
  },
  van: {
    w: 150,
    label: "Delivery van",
    draw: (
      <>
        <path className={s.body} d="M6 98V42a8 8 0 0 1 8-8h74a10 10 0 0 1 7.800 3.700L116 62l20 4.500a8 8 0 0 1 6 7.800V98Z" />
        <path className={s.glass} d="M84 42h6.500a4 4 0 0 1 3.100 1.500L109 62H84Z" />
        <path className={s.seam} d="M46 40v54M78 40v54M96 62v32" />
        <rect className={s.accent} x="6" y="70" width="72" height="4" />
        <rect className={s.lamp} x="138" y="72" width="4" height="6" rx="1" />
        <rect className={s.frame} x="132" y="91" width="14" height="7" rx="2" />
        <Well x={34} r={10} y={98} />
        <Well x={116} r={10} y={98} />
        <Wheel x={34} r={10} />
        <Wheel x={116} r={10} />
      </>
    ),
  },
  ambulance: {
    w: 150,
    label: "Ambulance",
    draw: (
      <>
        <rect className={s.accent} x="62" y="22" width="20" height="6" rx="2" />
        <path className={s.box} d="M6 98V34a6 6 0 0 1 6-6h74a8 8 0 0 1 6.800 3.800L98 42l18 20 20 4.500a8 8 0 0 1 6 7.800V98Z" />
        <path className={s.glass} d="M86 44h9.500L111 62H86Z" />
        <rect className={s.glass} x="14" y="40" width="24" height="16" rx="1.500" />
        <path className={s.seam} d="M46 34v60M80 34v60M96 62v32" />
        <rect className={s.accent} x="6" y="66" width="74" height="6" />
        <rect className={s.lamp} x="138" y="72" width="4" height="6" rx="1" />
        <rect className={s.frame} x="132" y="91" width="14" height="7" rx="2" />
        <Well x={34} r={10} y={98} />
        <Well x={116} r={10} y={98} />
        <Wheel x={34} r={10} />
        <Wheel x={116} r={10} />
      </>
    ),
  },
  pickup: {
    w: 138,
    label: "Pickup",
    draw: (
      <>
        <path className={s.frameLine} d="M10 66V50h52M30 50v16M50 50v16" />
        <rect className={s.mid} x="36" y="55" width="22" height="11" rx="1.500" />
        <path className={s.body} d="M6 96V70a4 4 0 0 1 4-4h52V46a6 6 0 0 1 6-6h24a8 8 0 0 1 6.300 3.100L113 62l15 3.800a8 8 0 0 1 6 7.700V96Z" />
        <path className={s.glass} d="M70 46h21.500a3 3 0 0 1 2.400 1.200L105 62H70Z" />
        <path className={s.seam} d="M62 66v28M90 46v48" />
        <rect className={s.lamp} x="130" y="71" width="4" height="5" rx="1" />
        <Well x={32} r={10.500} y={96} />
        <Well x={108} r={10.500} y={96} />
        <Wheel x={32} r={10.500} />
        <Wheel x={108} r={10.500} />
      </>
    ),
  },
  suv: {
    w: 126,
    label: "SUV",
    draw: (
      <>
        <rect className={s.frame} x="30" y="37" width="42" height="2.500" rx="1" />
        <path className={s.body} d="M6 96V66a6 6 0 0 1 1.500-4L20 44.500A8 8 0 0 1 27 40h46a8 8 0 0 1 6 2.700L96 62l18 4a8 8 0 0 1 6.200 7.800V96Z" />
        <path className={s.glass} d="M28 46h43.500a3 3 0 0 1 2.300 1.100L87 62H17Z" />
        <path className={s.pillar} d="M50 45v18" />
        <path className={s.seam} d="M50 64v30M78 64v30" />
        <rect className={s.lamp} x="116" y="71" width="4" height="5" rx="1" />
        <Well x={30} r={10.500} y={96} />
        <Well x={98} r={10.500} y={96} />
        <Wheel x={30} r={10.500} />
        <Wheel x={98} r={10.500} />
      </>
    ),
  },
  car: {
    w: 112,
    label: "Car",
    draw: (
      <>
        <path className={s.body} d="M6 97V76a6 6 0 0 1 4-5.600L26 64l12-13.500a8 8 0 0 1 6-2.700h25a8 8 0 0 1 6 2.700L88 64l14 3.500a6 6 0 0 1 4.500 5.800V97Z" />
        <path className={s.glass} d="M45 53h22.500a3 3 0 0 1 2.300 1L79 64H35l7.700-10a3 3 0 0 1 2.300-1Z" />
        <path className={s.pillar} d="M57 52v13" />
        <path className={s.seam} d="M57 66v28" />
        <rect className={s.lamp} x="102" y="73" width="4" height="5" rx="1" />
        <Well x={28} r={9} y={97} />
        <Well x={86} r={9} y={97} />
        <Wheel x={28} r={9} />
        <Wheel x={86} r={9} />
      </>
    ),
  },
};

export const VEHICLE_UNITS: Record<VehicleKind, number> = Object.fromEntries(
  Object.entries(ART).map(([k, v]) => [k, v.w])
) as Record<VehicleKind, number>;

interface VehicleProps {
  kind: VehicleKind;
  className?: string;
  /** Read aloud when the drawing carries meaning; otherwise it is decoration. */
  title?: string;
  /** Draw at true relative size: width = units x var(--unit). */
  scaled?: boolean;
  /** Face left instead of right. */
  flip?: boolean;
  style?: CSSProperties;
}

export default function Vehicle({ kind, className, title, scaled, flip, style }: VehicleProps) {
  const art = ART[kind];
  return (
    <svg
      className={[s.v, className ?? ""].join(" ")}
      viewBox={`0 0 ${art.w} 114`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      data-scaled={scaled ? "" : undefined}
      data-kind={kind}
      style={{ ["--vw" as string]: art.w, ...style }}
    >
      <g transform={flip ? `translate(${art.w} 0) scale(-1 1)` : undefined}>{art.draw}</g>
    </svg>
  );
}
