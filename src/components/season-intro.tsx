import {
  A,
  K,
  KINSHIP_LETTERS,
  LOGO_VIEWBOX,
  T_INNER,
  T_OUTER,
} from "@/lib/logo-paths";
import { CHRISTMAS_GREETINGS, NEW_YEAR_GREETINGS } from "@/lib/seasonal";
import SeasonIntroController from "@/components/season-intro-controller";

/**
 * "Switching on the lights": the seasonal intro.
 *
 * The TAK Kinship logo is already drawn like neon tubing (the T is a
 * continuous double wire, K-i-N-S-H-i-P are outlined tubes), so the season's
 * greeting is the logo being switched on, the way churches light up for the
 * watch-night service on 24 December. Current runs along the T's wire, the
 * letters ignite one by one, and the greeting arrives once the lights are on.
 * New Year adds the year in the same outline style, its last digit flickering
 * over to the new one like a sign changing.
 *
 * At Christmas the logo also becomes a small cartoon of itself: the green T
 * is the tree, so a star draws itself on top; the T's wire carries on as a
 * string of fairy lights draped over A and K; and two Santa hats drop onto
 * the dots of the i's in KiNSHiP. Then each language gets its own moment,
 * one greeting at a time, before the whole scene dims away.
 *
 * The markup is static and hidden by default. The inline script that follows
 * it runs before first paint and, only when it should play (in season, first
 * visit this session, motion allowed, or a ?season= preview), sets
 * html[data-season-intro="play"], which reveals it. The whole timeline is
 * CSS (app/season.css); the controller only handles skip, finish and replay.
 */

const DECIDE_SCRIPT = `(function(){try{
var d=document.documentElement,q=new URLSearchParams(location.search).get("season");
var n=new Date(Date.now()+108e5),m=n.getUTCMonth()+1,day=n.getUTCDate(),y=n.getUTCFullYear(),mode=null;
if(m===12&&day>=15&&day<=30)mode="christmas";else if((m===12&&day===31)||(m===1&&day<=7))mode="new-year";
if(q==="christmas"||q==="new-year")mode=q;if(q==="off")mode=null;
if(!mode)return;
d.setAttribute("data-season",mode);
var to=m===1?y:y+1,a=String(to-1),b=String(to),i=0;while(i<a.length&&a[i]===b[i])i++;
var set=function(s,v){var e=document.querySelectorAll(s);for(var k=0;k<e.length;k++)e[k].textContent=v;};
set("[data-year-prefix]",a.slice(0,i));set("[data-year-from]",a.slice(i));set("[data-year-to]",b.slice(i));set("[data-year-full]",b);
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches,seen=false;
try{seen=sessionStorage.getItem("tak:season-intro")==="1"}catch(e){}
if(q||(!reduce&&!seen))d.setAttribute("data-season-intro","play");
}catch(e){}})();`;

/* ---- Drawings, in the logo's own coordinates (viewBox 0 0 334 216). ---- */

/** A five-point star sitting above the T, the tree-topper. */
const STAR = (() => {
  const [cx, cy, outer, inner] = [57, -23, 13, 5.4];
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = ((-90 + k * 36) * Math.PI) / 180;
    const r = k % 2 ? inner : outer;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join("L")}Z`;
})();

/** The fairy-light wire: out of the T's top corner, two swags over A and K,
 *  then a loose end hanging past the K. Kept above the letters (A and K start
 *  at y=36.6) so the bulbs never touch them. */
type Pt = [number, number];
const SWAGS: [Pt, Pt, Pt][] = [
  [[112, 4], [160, 34], [206, 3]],
  [[206, 3], [256, 34], [304, 5]],
];
const WIRE =
  `M${SWAGS[0][0].join(",")}` +
  SWAGS.map(([, c, e]) => `Q${c.join(",")} ${e.join(",")}`).join("") +
  "Q318,4 323,20";

const onQuad = ([a, c, e]: [Pt, Pt, Pt], t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * e[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * e[1],
  ];
};

const BULB_COLOURS = ["#ff5247", "#ffc94a", "#36d27c", "#fff0cf"];
const BULBS: Pt[] = [
  ...SWAGS.flatMap((swag) => [0.22, 0.5, 0.78].map((t) => onQuad(swag, t))),
  [323, 20],
];

/** One C9 bulb hanging from (0,0): a socket, then a glass teardrop. */
const BULB_GLASS =
  "M0,3C3.3,3 4.1,6.8 2.6,10.3C1.8,12.2 0.8,13.5 0,13.9C-0.8,13.5 -1.8,12.2 -2.6,10.3C-4.1,6.8 -3.3,3 0,3Z";

/** A Santa hat whose brim sits on (0,0), the top of an i's dot, its tip
 *  flopping to the right with a bobble. */
const HAT_BODY =
  "M-6.2,-2.6C-5.4,-8.6 -1.4,-12.4 3.6,-12C7,-11.7 9.4,-10 10.4,-7.4C8.2,-8.3 5.8,-8 4.8,-6.4C4.2,-5.1 4.9,-3.8 6.2,-2.6Z";
const I_DOTS: Pt[] = [
  [68.83, 151.6],
  [273.9, 151.6],
];

function Languages({ greetings }: { greetings: typeof CHRISTMAS_GREETINGS }) {
  // Everything after the lead greeting, one language at a time, each with
  // its name beneath it. They share one slot, so nothing shifts.
  return (
    <div className="tak-si-langs">
      {greetings.slice(1).map((g, i) => (
        <p key={g.lang} className="tak-si-lang" style={{ ["--n" as string]: i }}>
          <span className="tak-si-lang-text" lang={g.lang}>
            {g.text}
          </span>
          <span className="tak-si-lang-name">{g.language}</span>
        </p>
      ))}
    </div>
  );
}

export default function SeasonIntro() {
  return (
    <>
      <div
        id="tak-season-intro"
        className="tak-si"
        role="region"
        aria-label="Season's greeting from TAK Kinship"
      >
        <div className="tak-si-haze" aria-hidden="true" />

        <div className="tak-si-stage">
          <svg
            className="tak-si-logo"
            viewBox={LOGO_VIEWBOX}
            role="img"
            aria-label="TAK Kinship"
          >
            {/* Unlit tubes: always there, faint. */}
            <g className="tak-si-unlit">
              <path d={T_OUTER} />
              <path d={T_INNER} />
              <path d={A} />
              <path d={K} />
              {KINSHIP_LETTERS.map((d, i) => (
                <path key={i} d={d} className="tak-si-tube" />
              ))}
            </g>

            {/* The T's wire takes the current first. */}
            <g className="tak-si-t">
              <path d={T_OUTER} className="tak-si-t-outer" />
              <path d={T_INNER} className="tak-si-t-inner" />
            </g>
            <path d={T_INNER} pathLength={1} className="tak-si-spark" />
            <path d={T_OUTER} pathLength={1} className="tak-si-spark tak-si-spark-2" />

            <g className="tak-si-ak">
              <path d={A} />
              <path d={K} />
            </g>

            {/* K-i-N-S-H-i-P ignite left to right. */}
            {KINSHIP_LETTERS.map((d, i) => (
              <path
                key={i}
                d={d}
                className="tak-si-tube tak-si-lit"
                style={{ ["--i" as string]: i }}
              />
            ))}

            {/* Christmas only: the T becomes the tree. */}
            <g className="tak-si-xmas" aria-hidden="true">
              <path d={STAR} pathLength={1} className="tak-si-star" />

              <path d={WIRE} pathLength={1} className="tak-si-wire" />
              {BULBS.map(([x, y], i) => (
                <g
                  key={i}
                  transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${i % 2 ? 9 : -9})`}
                >
                  <g
                    className="tak-si-bulb"
                    style={{
                      ["--i" as string]: i,
                      ["--c" as string]: BULB_COLOURS[i % BULB_COLOURS.length],
                    }}
                  >
                    <rect x={-1.7} y={-0.4} width={3.4} height={3.8} rx={0.6} className="tak-si-socket" />
                    <path d={BULB_GLASS} className="tak-si-glass" />
                  </g>
                </g>
              ))}

              {I_DOTS.map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <g className="tak-si-hat" style={{ ["--i" as string]: i }}>
                    <path d={HAT_BODY} className="tak-si-hat-body" />
                    <rect x={-7.4} y={-3.4} width={14.8} height={3.8} rx={1.9} className="tak-si-hat-fur" />
                    <circle cx={10.6} cy={-7.2} r={2.3} className="tak-si-hat-fur" />
                  </g>
                </g>
              ))}
            </g>
          </svg>

          <div className="tak-si-copy tak-si-copy-christmas">
            <p className="tak-si-greeting" lang="en">
              Merry Christmas
            </p>
            <p className="tak-si-from">from Kakoba, Mbarara</p>
            <Languages greetings={CHRISTMAS_GREETINGS} />
          </div>

          <div className="tak-si-copy tak-si-copy-new-year">
            <p className="tak-si-year" aria-label="The new year">
              <span data-year-prefix>202</span>
              <span className="tak-si-swap">
                <span className="tak-si-from-digit" data-year-from>
                  6
                </span>
                <span className="tak-si-to-digit" data-year-to>
                  7
                </span>
              </span>
            </p>
            <p className="tak-si-greeting" lang="en">
              Happy New Year
            </p>
            <p className="tak-si-from">from Kakoba, Mbarara</p>
            <Languages greetings={NEW_YEAR_GREETINGS} />
          </div>
        </div>

        <button type="button" className="tak-si-skip" data-season-skip>
          Skip <span aria-hidden="true">→</span>
        </button>
      </div>
      <script dangerouslySetInnerHTML={{ __html: DECIDE_SCRIPT }} />
      <SeasonIntroController />
    </>
  );
}
