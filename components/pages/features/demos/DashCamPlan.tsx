import s from "./DashCamPlan.module.css";

/**
 * The dash cam page's main visual. Dash cam is planned, so this is a drawing
 * of the idea and nothing more: where the camera would sit, and how a clip
 * would hang on one moment of a trip. Everything that does not exist yet is
 * drawn dashed. There is no player, no footage and nothing to operate.
 *
 * Two drawings, each 600 x 436. Their words are HTML over the drawing, so they
 * stay readable at any size. The cab's wheel stands on the bottom edge, so the
 * rule above the caption is the ground.
 */

const W = 600;
const H = 436;
const at = (x: number, y: number) => ({ left: `${((x / W) * 100).toFixed(3)}%`, top: `${((y / H) * 100).toFixed(3)}%` });

export default function DashCamPlan() {
  return (
    <div className={s.plan}>
      <figure className={s.cell}>
        <div
          className={s.art}
          role="img"
          aria-label="Drawing of a truck cab from the side with its near wall removed. A camera, drawn dashed because it is planned, hangs inside at the top of the windscreen and looks at the road ahead."
        >
          <svg className={s.svg} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
            {/* What the camera would see */}
            <path className={s.view} d="M262 101 600 28V318Z" />
            <path className={s.viewEdge} d="M262 101 600 28M262 101 600 318" />

            {/* The front of the load space, running off the drawing */}
            <rect className={s.inside} x="0" y="54" width="24" height="270" />
            <rect className={s.shell} x="0" y="42" width="36" height="12" />
            <rect className={s.shell} x="0" y="324" width="36" height="12" />
            <rect className={s.shell} x="24" y="42" width="12" height="294" />
            <rect className={s.frame} x="0" y="336" width="296" height="22" />

            {/* The cab in section */}
            <path
              className={s.cab}
              d="M60 346V99A23 23 0 0 1 83 76H229.500A36.600 36.600 0 0 1 261.500 94.800L332.500 220.300A55 55 0 0 1 339.400 247.300V346H280A66 66 0 0 0 172 346Z"
            />
            <path className={s.glassGap} d="M264 99.200 330.500 216.800" />
            <path className={s.glass} d="M264 99.200 330.500 216.800" />
            <g className={s.fixture}>
              <rect x="134" y="296" width="34" height="46" />
              <rect x="104" y="276" width="96" height="20" rx="8" />
              <rect x="94" y="158" width="24" height="124" rx="9" transform="rotate(-5 106 220)" />
              <rect x="88" y="126" width="22" height="34" rx="8" transform="rotate(-5 99 143)" />
              <path d="M276 226 324 228Q332 230 332 238V282H282L270 254Z" />
            </g>
            <path className={s.wheelRim} d="M236 190 258 234" />
            <path className={s.column} d="M247 212 278 234" />
            <g className={s.figure}>
              <path strokeWidth="30" d="M154 178 140 266" />
              <path strokeWidth="24" d="M142 268 218 262" />
              <path strokeWidth="20" d="M218 262 280 314" />
              <path strokeWidth="14" d="M282 318 300 315" />
              <path strokeWidth="16" d="M158 192 196 224 238 208" />
            </g>
            <circle className={s.figureHead} cx="162" cy="146" r="23" />
            <rect className={s.lamp} x="325" y="294" width="10" height="24" rx="3" />
            <rect className={s.frame} x="296" y="346" width="52" height="28" rx="6" />
            <circle className={s.tyre} cx="226" cy="384" r="52" />
            <circle className={s.rim} cx="226" cy="384" r="27" />
            <circle className={s.tyre} cx="226" cy="384" r="9" />

            {/* The camera: planned, so dashed */}
            <path className={s.mount} d="M230 80V90" />
            <rect className={s.camera} x="208" y="90" width="44" height="24" rx="5" />
            <circle className={s.camera} cx="255" cy="102" r="6.500" />
            <circle className={s.ring} cx="234" cy="102" r="42" />
            <path className={s.leader} d="M264 72 312 36" />
          </svg>
          <span className={s.label} data-anchor="start" style={at(318, 30)}>
            Camera
          </span>
          <span className={`${s.label} ${s.soft}`} data-anchor="end" style={at(588, 172)}>
            The road ahead
          </span>
        </div>
        <figcaption className={s.caption}>
          <h3>Where the camera would sit</h3>
          <p>Behind the windscreen, looking at the road ahead.</p>
        </figcaption>
      </figure>

      <figure className={s.cell}>
        <div
          className={s.art}
          role="img"
          aria-label="Drawing of a trip as a line from start to end with two stops. One moment on the line is marked, and an empty frame for a video clip, drawn dashed because it is planned, is joined to that moment."
        >
          <svg className={s.svg} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
            {/* The clip: an empty frame, joined to one moment of the trip */}
            <rect className={s.clip} x="180" y="70" width="240" height="135" rx="6" />
            <path className={s.joint} d="M300 205V306" />

            {/* The trip */}
            <path className={s.trip} d="M50 320H550" />
            <path className={s.span} d="M268 320H332" />
            <circle className={s.end} cx="50" cy="320" r="9" />
            <circle className={s.stop} cx="170" cy="320" r="6.500" />
            <circle className={s.stop} cx="450" cy="320" r="6.500" />
            <circle className={s.endFill} cx="550" cy="320" r="9" />
            <circle className={s.moment} cx="300" cy="320" r="12" />
            <circle className={s.momentDot} cx="300" cy="320" r="4.500" />
          </svg>
          <span className={`${s.label} ${s.soft}`} style={at(300, 137.500)}>
            Video clip
          </span>
          <span className={`${s.label} ${s.soft}`} data-anchor="start" style={at(40, 362)}>
            Start
          </span>
          <span className={`${s.label} ${s.soft}`} style={at(170, 362)}>
            Stop
          </span>
          <span className={s.label} style={at(300, 362)}>
            This moment
          </span>
          <span className={`${s.label} ${s.soft}`} style={at(450, 362)}>
            Stop
          </span>
          <span className={`${s.label} ${s.soft}`} data-anchor="end" style={at(560, 362)}>
            End
          </span>
        </div>
        <figcaption className={s.caption}>
          <h3>How a clip would join a trip</h3>
          <p>A clip would belong to one moment on the trip, such as a harsh braking alert, and be opened from that point.</p>
        </figcaption>
      </figure>
    </div>
  );
}
