"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Section from "@/components/section";
import Button from "@/components/button";
import { Glow } from "@/components/decor";
import {
  CHRISTMAS_GREETINGS,
  NEW_YEAR_GREETINGS,
  ROUTE_STOPS,
  arrivingYear,
  msUntilNewYear,
  previewSeason,
  seasonFor,
  type Greeting,
  type SeasonMode,
} from "@/lib/seasonal";

const ROTATE_MS = 2600;
const FADE_MS = 320;

type Point = { x: number; y: number };

/** Smooth curve through the stops (Catmull-Rom converted to cubic Béziers),
 *  so the road bends like a road instead of zig-zagging between towns. */
function roadPath(points: Point[]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/** A one-second clock shared by every subscriber. The server snapshot is 0,
 *  which keeps the section out of the server render entirely: its content
 *  depends on the visitor's current time, which the cached page cannot know. */
let clockMs = 0;
const clockListeners = new Set<() => void>();
let clockTimer: number | undefined;

function subscribeClock(onTick: () => void) {
  clockListeners.add(onTick);
  if (clockTimer === undefined) {
    clockMs = Date.now();
    clockTimer = window.setInterval(() => {
      clockMs = Date.now();
      clockListeners.forEach((listener) => listener());
    }, 1000);
  }
  return () => {
    clockListeners.delete(onTick);
    if (clockListeners.size === 0 && clockTimer !== undefined) {
      window.clearInterval(clockTimer);
      clockTimer = undefined;
    }
  };
}

function useNowMs() {
  return useSyncExternalStore(
    subscribeClock,
    () => clockMs || Date.now(),
    () => 0,
  );
}

const noSubscribe = () => () => {};

function useSearch() {
  return useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
}

function GreetingRotator({
  greetings,
  scope,
  reduced,
}: {
  greetings: Greeting[];
  scope: string;
  reduced: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reduced) return;
    let fade: number | undefined;
    const id = window.setInterval(() => {
      setVisible(false);
      fade = window.setTimeout(() => {
        setIndex((i) => (i + 1) % greetings.length);
        setVisible(true);
      }, FADE_MS);
    }, ROTATE_MS + FADE_MS);
    return () => {
      window.clearInterval(id);
      if (fade) window.clearTimeout(fade);
    };
  }, [greetings.length, reduced]);

  const current = greetings[index % greetings.length];

  if (reduced) {
    // Still version: every greeting at once, no motion.
    return (
      <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-3 p-0">
        {greetings.map((g) => (
          <li key={g.lang} className="flex items-baseline gap-2">
            <span lang={g.lang} className="font-display text-2xl font-bold md:text-3xl">
              {g.text}
            </span>
            <span className="font-mono-eyebrow text-[11px] uppercase tracking-[0.14em] text-text-muted">
              {g.lang}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div>
      {/* Screen readers get the full set once, each in its own language,
          rather than an announcement every three seconds. */}
      <ul className="sr-only">
        {greetings.map((g) => (
          <li key={g.lang} lang={g.lang}>
            {g.text} ({g.language})
          </li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className={`transition-[opacity,transform] duration-[320ms] ease-out ${
          visible ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
        }`}
      >
        <p
          lang={current.lang}
          className="font-display m-0 text-4xl font-bold leading-[1.05] tracking-tight md:text-[64px]"
        >
          {current.text}
        </p>
        <p className="font-mono-eyebrow m-0 mt-4 text-[12px] text-text-muted">
          <span className="text-text-accent">t</span>(&quot;{scope}&quot;, &quot;
          <span className="text-text-primary">{current.lang}</span>&quot;)
          <span className="ml-3 opacity-70">{"// "}{current.language}</span>
        </p>
      </div>
    </div>
  );
}

type Layout = "wide" | "tall";

const LAYOUT = {
  wide: { viewBox: "0 0 1200 220", yearNode: { x: 70, y: 70 }, nameSize: 13, homeSize: 15, kmSize: 12, yearSize: 22 },
  tall: { viewBox: "0 0 340 470", yearNode: { x: 190, y: 440 }, nameSize: 15, homeSize: 17, kmSize: 13, yearSize: 22 },
} as const;

function RouteMap({
  mode,
  year,
  reduced,
  layout,
}: {
  mode: SeasonMode;
  year: number;
  reduced: boolean;
  layout: Layout;
}) {
  const cfg = LAYOUT[layout];
  const wide = layout === "wide";
  const extended = mode !== "christmas";
  const stops = useMemo(
    () => ROUTE_STOPS.map((s) => ({ ...s, px: wide ? s.x : s.vx, py: wide ? s.y : s.vy })),
    [wide],
  );
  const points: Point[] = useMemo(() => {
    const base = stops.map(({ px, py }) => ({ x: px, y: py }));
    // New Year: the road keeps going one stop past Mbarara.
    return extended ? [...base, cfg.yearNode] : base;
  }, [stops, extended, cfg]);
  const d = roadPath(points);
  const home = stops[stops.length - 1];
  const travelSeconds = extended ? 10 : 8;
  const roadId = `tak-season-road-${layout}`;
  const glowId = `tak-season-glow-${layout}`;

  // Wide: labels above and below each stop. Tall: labels to the right.
  const nameAt = (x: number, y: number) =>
    wide ? { x, y: y - 22, anchor: "middle" as const } : { x: x + 20, y: y - 2, anchor: "start" as const };
  const subAt = (x: number, y: number) =>
    wide ? { x, y: y + 34, anchor: "middle" as const } : { x: x + 20, y: y + 16, anchor: "start" as const };

  return (
    <svg
      viewBox={cfg.viewBox}
      role="img"
      aria-label={
        extended
          ? `The road west from Kampala through Masaka to Mbarara, continuing on to ${year}.`
          : "The road west from Kampala through Mpigi, Masaka and Lyantonde to Mbarara, where TAK Kinship is."
      }
      className="h-auto w-full overflow-visible"
    >
      <defs>
        <filter id={glowId} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Road bed, then the centre line. */}
      <path d={d} fill="none" stroke="var(--border-subtle)" strokeWidth="10" strokeLinecap="round" />
      <path
        id={roadId}
        d={d}
        fill="none"
        stroke="var(--text-muted)"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeDasharray="10 12"
        strokeLinecap="round"
      />

      {stops.map((stop) => {
        const isHome = stop.name === home.name;
        const name = nameAt(stop.px, stop.py);
        const sub = subAt(stop.px, stop.py);
        return (
          <g key={stop.name}>
            {isHome && !reduced && (
              <circle cx={stop.px} cy={stop.py} r="9" fill="var(--text-accent)" opacity="0.35">
                <animate attributeName="r" values="9;26;9" dur="2.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.35;0;0.35" dur="2.8s" repeatCount="indefinite" />
              </circle>
            )}
            <circle
              cx={stop.px}
              cy={stop.py}
              r={isHome ? 8 : stop.major ? 6 : 4}
              fill={isHome ? "var(--text-accent)" : "var(--bg-elevated)"}
              stroke={isHome ? "var(--text-accent)" : "var(--text-muted)"}
              strokeWidth="2"
            />
            <text
              x={name.x}
              y={name.y}
              textAnchor={name.anchor}
              className="font-mono-eyebrow"
              fontSize={isHome ? cfg.homeSize : cfg.nameSize}
              letterSpacing="2"
              fill={isHome ? "var(--text-accent)" : "var(--text-secondary)"}
            >
              {stop.name.toUpperCase()}
            </text>
            {stop.major && (
              <text
                x={sub.x}
                y={sub.y}
                textAnchor={sub.anchor}
                className="font-mono-eyebrow"
                fontSize={cfg.kmSize}
                fill="var(--text-muted)"
              >
                {isHome ? "TAK Kinship · home" : stop.km === 0 ? "0 km" : `~${stop.km} km`}
              </text>
            )}
          </g>
        );
      })}

      {extended && (
        <g>
          <circle cx={cfg.yearNode.x} cy={cfg.yearNode.y} r="8" fill="none" stroke="var(--text-accent)" strokeWidth="2" strokeDasharray="3 4" />
          <text
            x={wide ? cfg.yearNode.x : cfg.yearNode.x + 20}
            y={wide ? cfg.yearNode.y - 26 : cfg.yearNode.y + 8}
            textAnchor={wide ? "middle" : "start"}
            className="font-display"
            fontSize={cfg.yearSize}
            fontWeight="700"
            fill="var(--text-primary)"
          >
            {year}
          </text>
        </g>
      )}

      {/* The traveller. Also reads as a data packet, which is the point. */}
      {reduced ? (
        <circle cx={home.px} cy={home.py} r="5" fill="var(--text-primary)" filter={`url(#${glowId})`} />
      ) : (
        <g filter={`url(#${glowId})`}>
          <circle r="5" fill="var(--text-primary)">
            <animateMotion dur={`${travelSeconds}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.45 0 0.25 1">
              <mpath href={`#${roadId}`} />
            </animateMotion>
          </circle>
          <circle r="3" fill="var(--text-accent)" opacity="0.6">
            <animateMotion dur={`${travelSeconds}s`} begin="0.18s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.45 0 0.25 1">
              <mpath href={`#${roadId}`} />
            </animateMotion>
          </circle>
        </g>
      )}
    </svg>
  );
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function Countdown({ ms }: { ms: number }) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return (
    <p className="font-mono-eyebrow m-0 text-[13px] text-text-muted" aria-live="off">
      <span className="text-text-accent">T−</span>
      <span className="font-display ml-1 text-3xl font-bold tabular-nums text-text-primary md:text-5xl">
        {pad(h)}:{pad(m)}:{pad(s)}
      </span>
      <span className="ml-3">to midnight in Mbarara (EAT)</span>
    </p>
  );
}

export default function SeasonalGreeting() {
  const reduced = useReducedMotion();
  const nowMs = useNowMs();
  const search = useSearch();
  if (!nowMs) return null;

  const now = new Date(nowMs);
  const mode = previewSeason(search) ?? seasonFor(now);
  if (!mode) return null;

  const year = arrivingYear(now);
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Kampala",
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);

  const copy = {
    christmas: {
      eyebrow: "Christmas · from Kakoba, Mbarara",
      title: "Everyone is heading west.",
      accent: "We're already home.",
      body: "Every December the road out of Kampala fills up: Mpigi, Masaka, Lyantonde, and on to Mbarara, where our office is. Kinship has always meant the people you go home to. This year it also meant the clients who trusted us with their ideas, and a team that keeps growing up together. From all of us in Mbarara: thank you, and travel home safely.",
      greetings: CHRISTMAS_GREETINGS,
      scope: "season.christmas",
    },
    countdown: {
      eyebrow: "31 December · Mbarara time",
      title: `Next stop: ${year}.`,
      accent: "",
      body: `The road doesn't end in Mbarara. Thank you for building with us this year. We're counting down on Mbarara's clock, and we'll see you on the other side.`,
      greetings: NEW_YEAR_GREETINGS,
      scope: "season.new_year",
    },
    "new-year": {
      eyebrow: `1 January ${year} · arrived`,
      title: `${year} is live.`,
      accent: "",
      body: `Thank you for building with us last year. Whatever you're planning for ${year}, we'd love to hear about it.`,
      greetings: NEW_YEAR_GREETINGS,
      scope: "season.new_year",
    },
  }[mode];

  return (
    <Section pt={20} pb={120}>
      <section
        aria-label={mode === "christmas" ? "Christmas greeting" : "New Year greeting"}
        className="relative overflow-hidden rounded-2xl border border-border-subtle bg-elevated px-6 py-12 md:px-14 md:py-16"
      >
        <Glow className="-right-10 -top-10" size={480} strength={0.16} />
        <Glow className="bottom-0 left-10" size={360} strength={0.08} />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono-eyebrow m-0 text-xs font-medium uppercase tracking-[0.18em] text-text-accent">
            {copy.eyebrow}
          </p>
          <p className="font-mono-eyebrow m-0 text-xs uppercase tracking-[0.14em] text-text-muted">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[var(--text-accent)] align-middle" />
            Mbarara {clock} EAT
          </p>
        </div>

        <div className="relative mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <h2 className="font-display m-0 text-3xl font-bold leading-[1.1] tracking-tight md:text-[44px]">
              {copy.title}
              {copy.accent && (
                <>
                  <br />
                  <span className="text-text-accent">{copy.accent}</span>
                </>
              )}
            </h2>
            {mode === "countdown" && (
              <div className="mt-6">
                <Countdown ms={msUntilNewYear(now)} />
              </div>
            )}
          </div>
          <GreetingRotator greetings={copy.greetings} scope={copy.scope} reduced={reduced} />
        </div>

        <div className="relative mt-12 hidden md:block">
          <RouteMap mode={mode} year={year} reduced={reduced} layout="wide" />
        </div>
        <div className="relative mx-auto mt-10 max-w-[340px] md:hidden">
          <RouteMap mode={mode} year={year} reduced={reduced} layout="tall" />
        </div>

        <div className="relative mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="m-0 max-w-[640px] text-[15px] leading-relaxed text-text-secondary">{copy.body}</p>
          {mode === "new-year" && (
            <Button variant="primary" size="md" href="/contact">
              {`Plan something for ${year}`}
            </Button>
          )}
        </div>
      </section>
    </Section>
  );
}
