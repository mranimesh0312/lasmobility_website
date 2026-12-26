import s from "./Cutaway.module.css";

/**
 * A box truck from the side with its near wall taken off, so the five parts a
 * visitor can pick are in view: the tracker behind the dashboard, the level
 * probe in the fuel tank, the temperature probe in the load space, the camera
 * at the windscreen (planned, so drawn dashed) and the driver with the key
 * reader. Thin lines show the probes and the reader wired to the tracker.
 *
 * Drawing space 1230 x 680, the truck standing on y = 546. The bands above and
 * below the truck hold the part names on wider screens; a phone shows only the
 * truck. Each part is a group marked `data-part`, restyled when it is chosen.
 */

function Wheel({ x }: { x: number }) {
  return (
    <g>
      <circle className={s.tyre} cx={x} cy="494" r="52" />
      <circle className={s.rim} cx={x} cy="494" r="27" />
      <circle className={s.tyre} cx={x} cy="494" r="9" />
    </g>
  );
}

export default function TruckCutaway() {
  return (
    <svg className={s.truck} viewBox="0 0 1230 680" aria-hidden="true" focusable="false">
      <path className={s.ground} d="M24 546H1206" />

      {/* Chassis */}
      <rect className={s.frame} x="70" y="446" width="990" height="22" />
      <rect className={s.frame} x="58" y="466" width="14" height="40" />

      {/* Load space: roof, floor and front wall cut through, the inside open to view */}
      <rect className={s.inside} x="68" y="164" width="720" height="270" />
      <g className={s.fixture}>
        <rect x="300" y="340" width="120" height="94" />
        <rect x="312" y="262" width="96" height="78" />
        <rect x="432" y="302" width="132" height="132" />
        <rect x="576" y="358" width="100" height="76" />
        <rect x="586" y="290" width="80" height="68" />
      </g>
      <path className={s.strap} d="M360 340v94M360 262v78M498 302v132M626 358v76M626 290v68" />
      <rect className={s.shell} x="56" y="152" width="744" height="12" />
      <rect className={s.shell} x="56" y="434" width="744" height="12" />
      <rect className={s.shell} x="788" y="152" width="12" height="294" />

      {/* The part of the near wall that is left on, and the edge where it was cut */}
      <path className={s.skin} d="M56 152H330L262 446H56Z" />
      <path className={s.rib} d="M96 160v280M136 160v280M176 160v280M216 160v280M256 160v280" />
      <path className={s.stripe} d="M56 380H277.300L274.500 392H56Z" />
      <path className={s.cutEdge} d="M330 152 262 446" />

      {/* Cab: the shell in section, seat, wheel and dashboard inside */}
      <path
        className={s.cab}
        d="M824 456V209A23 23 0 0 1 847 186H993.500A36.600 36.600 0 0 1 1025.500 204.800L1096.500 330.300A55 55 0 0 1 1103.400 357.300V456H1044A66 66 0 0 0 936 456Z"
      />
      <path className={s.glassGap} d="M1028 209.200 1094.500 326.800" />
      <path className={s.glass} d="M1028 209.200 1094.500 326.800" />
      <g className={s.fixture}>
        <rect x="898" y="406" width="34" height="46" />
        <rect x="868" y="386" width="96" height="20" rx="8" />
        <rect x="858" y="268" width="24" height="124" rx="9" transform="rotate(-5 870 330)" />
        <rect x="852" y="236" width="22" height="34" rx="8" transform="rotate(-5 863 253)" />
        <path d="M1040 336 1088 338Q1096 340 1096 348V392H1046L1034 364Z" />
      </g>
      <path className={s.wheelRim} d="M1000 300 1022 344" />
      <path className={s.column} d="M1011 322 1042 344" />
      <rect className={s.lamp} x="1089" y="404" width="10" height="24" rx="3" />
      <rect className={s.frame} x="1060" y="456" width="52" height="28" rx="6" />

      {/* Wiring: both probes and the key reader are read through the tracker */}
      <path className={s.wire} d="M1080 374V457H623M778 457V172H708M1052 366 1048 373" />

      {/* Fuel tank, opened to show the level */}
      <rect className={s.tankBody} x="520" y="456" width="180" height="68" rx="22" />
      <path className={s.fuel} d="M521 486H699V502A21 21 0 0 1 678 523H542A21 21 0 0 1 521 502Z" />
      <path className={s.strap} d="M556 457v66M664 457v66" />

      <Wheel x={268} />
      <Wheel x={388} />
      <Wheel x={990} />

      {/* The lines from each name to its part */}
      <g className={s.leaders}>
        <path data-part="cargo" d="M690 124V164" />
        <path data-part="driver" d="M926 124V232" />
        <path data-part="camera" d="M1091 141 1024 208" />
        <path data-part="tank" d="M612 586V518" />
        <path data-part="tracker" d="M1091 361H1150V586" />
      </g>

      {/* The five parts */}
      <g className={s.hot} data-part="cargo">
        <path className={s.glow} d="M327.200 164H788V434H264.800Z" />
        <path className={s.partLine} d="M690 180V228" />
        <rect className={s.device} x="672" y="164" width="36" height="16" rx="4" />
        <circle className={s.device} cx="690" cy="236" r="8" />
        <circle className={s.ring} cx="690" cy="204" r="52" />
      </g>

      <g className={s.hot} data-part="tank">
        <rect className={s.glow} x="520" y="456" width="180" height="68" rx="22" />
        <path className={s.partLine} d="M612 458V514" />
        <rect className={s.device} x="601" y="446" width="22" height="12" rx="2" />
        <circle className={s.device} cx="612" cy="486" r="6" />
        <circle className={s.ring} cx="612" cy="486" r="46" />
      </g>

      <g className={s.hot} data-part="driver">
        <g className={s.figure}>
          <path strokeWidth="30" d="M918 288 904 376" />
          <path strokeWidth="24" d="M906 378 982 372" />
          <path strokeWidth="20" d="M982 372 1044 424" />
          <path strokeWidth="14" d="M1046 428 1064 425" />
          <path strokeWidth="16" d="M922 302 960 334 1002 318" />
        </g>
        <circle className={s.figureHead} cx="926" cy="256" r="23" />
        <circle className={s.device} cx="1042" cy="378" r="8" />
        <circle className={s.deviceDot} cx="1042" cy="378" r="2.500" />
        <circle className={s.ring} cx="1042" cy="378" r="17" />
      </g>

      <g className={s.hot} data-part="camera">
        <path className={s.partLine} d="M1002 190V202" />
        <rect className={`${s.device} ${s.dashed}`} x="986" y="202" width="32" height="18" rx="4" />
        <circle className={`${s.device} ${s.dashed}`} cx="1021" cy="211" r="5.500" />
        <circle className={`${s.ring} ${s.dashed}`} cx="1004" cy="211" r="34" />
      </g>

      <g className={s.hot} data-part="tracker">
        <path className={s.partLine} d="M1082 348V339" />
        <rect className={s.device} x="1052" y="348" width="38" height="26" rx="3" />
        <circle className={s.deviceDot} cx="1061" cy="357" r="3" />
        <circle className={s.ring} cx="1071" cy="361" r="38" />
      </g>
    </svg>
  );
}
