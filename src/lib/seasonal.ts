/**
 * Seasonal greeting: data and calendar logic.
 *
 * The idea: in Uganda, Christmas is the journey home. Every December the road
 * west out of Kampala fills up (Mpigi, Masaka, Lyantonde) and much of it ends
 * in Mbarara, where TAK Kinship already is. "Kinship" is the people you go
 * home to. The New Year piece carries the same road one stop further: 2027.
 *
 * Everything is computed in East Africa Time (UTC+3, no daylight saving), the
 * office's own clock, so the countdown ends at midnight in Mbarara rather than
 * at the visitor's local midnight. Nothing here hardcodes a year: next
 * December the same code greets the following year.
 */

export type SeasonMode = "christmas" | "countdown" | "new-year";

export type Greeting = {
  /** BCP 47 tag, set as `lang` on the element so screen readers and
   *  translation tools treat the phrase as its own language. */
  lang: string;
  language: string;
  text: string;
};

/**
 * Greetings in the languages TAK works and lives in. Sources were checked for
 * each phrase; Runyankore is built from the Peace Corps Runyankole manual
 * ("Noiri" = Christmas, "nungi" = good, "omwaka" = year) and must be confirmed
 * by a native speaker before this ships.
 */
export const CHRISTMAS_GREETINGS: Greeting[] = [
  { lang: "en", language: "English", text: "Merry Christmas" },
  { lang: "nyn", language: "Runyankore", text: "Noiri nungi" },
  { lang: "lg", language: "Luganda", text: "Sekukkulu ennungi" },
  { lang: "sw", language: "Kiswahili", text: "Krismasi njema" },
  { lang: "rw", language: "Kinyarwanda", text: "Noheli nziza" },
  { lang: "de", language: "Deutsch", text: "Frohe Weihnachten" },
];

export const NEW_YEAR_GREETINGS: Greeting[] = [
  { lang: "en", language: "English", text: "Happy New Year" },
  { lang: "nyn", language: "Runyankore", text: "Omwaka omuhyaka murungi" },
  { lang: "sw", language: "Kiswahili", text: "Heri ya Mwaka Mpya" },
  { lang: "rw", language: "Kinyarwanda", text: "Umwaka mushya muhire" },
  { lang: "de", language: "Deutsch", text: "Frohes neues Jahr" },
];

/** The road west, Kampala to Mbarara (Masaka Road, about 270 km).
 *  `x`/`y` are the wide layout, which runs right to left on purpose: the
 *  journey heads west. `vx`/`vy` are the phone layout, read top to bottom. */
export const ROUTE_STOPS = [
  { name: "Kampala", km: 0, x: 1120, y: 64, vx: 230, vy: 40, major: true },
  { name: "Mpigi", km: 37, x: 990, y: 92, vx: 200, vy: 110, major: false },
  { name: "Masaka", km: 130, x: 730, y: 150, vx: 120, vy: 190, major: true },
  { name: "Lyantonde", km: 205, x: 500, y: 118, vx: 170, vy: 270, major: false },
  { name: "Mbarara", km: 270, x: 250, y: 136, vx: 90, vy: 350, major: true },
] as const;

const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Calendar fields of `now` as read on a wall clock in Mbarara. */
export function eatParts(now: Date) {
  const eat = new Date(now.getTime() + EAT_OFFSET_MS);
  return {
    year: eat.getUTCFullYear(),
    month: eat.getUTCMonth() + 1,
    day: eat.getUTCDate(),
  };
}

/**
 * Which piece to show, if any:
 * - 15–30 December: Christmas, the road home.
 * - 31 December: countdown to midnight in Mbarara.
 * - 1–7 January: the new year has arrived.
 * - Otherwise nothing; the section removes itself.
 */
export function seasonFor(now: Date): SeasonMode | null {
  const { month, day } = eatParts(now);
  if (month === 12 && day >= 15 && day <= 30) return "christmas";
  if (month === 12 && day === 31) return "countdown";
  if (month === 1 && day <= 7) return "new-year";
  return null;
}

/** The year being welcomed: next year in December, this year in January. */
export function arrivingYear(now: Date): number {
  const { year, month } = eatParts(now);
  return month === 12 ? year + 1 : year;
}

/** Milliseconds until 00:00 EAT on 1 January of the arriving year. */
export function msUntilNewYear(now: Date): number {
  const target = Date.UTC(arrivingYear(now), 0, 1) - EAT_OFFSET_MS;
  return Math.max(0, target - now.getTime());
}

/** `?season=christmas|countdown|new-year` previews a mode out of season, so
 *  the piece can be reviewed before it goes live. */
export function previewSeason(search: string): SeasonMode | null {
  const value = new URLSearchParams(search).get("season");
  return value === "christmas" || value === "countdown" || value === "new-year"
    ? value
    : null;
}
