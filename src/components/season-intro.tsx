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

function GreetingLine({ greetings }: { greetings: typeof CHRISTMAS_GREETINGS }) {
  // Everything after the lead greeting, in one calm line.
  return (
    <p className="tak-si-langs">
      {greetings.slice(1).map((g, i) => (
        <span key={g.lang}>
          {i > 0 && <span aria-hidden="true" className="tak-si-dot">·</span>}
          <span lang={g.lang} title={g.language}>
            {g.text}
          </span>
        </span>
      ))}
    </p>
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
          </svg>

          <div className="tak-si-copy tak-si-copy-christmas">
            <p className="tak-si-greeting" lang="en">
              Merry Christmas
            </p>
            <GreetingLine greetings={CHRISTMAS_GREETINGS} />
            <p className="tak-si-from">from Kakoba, Mbarara</p>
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
            <GreetingLine greetings={NEW_YEAR_GREETINGS} />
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
