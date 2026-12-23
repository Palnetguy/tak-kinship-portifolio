/**
 * Seasonal greetings in the languages TAK Kinship works and lives in.
 *
 * The dates and the intro itself live in components/season-intro.tsx, which
 * decides the season before first paint in East Africa Time (UTC+3), so the
 * greeting changes at midnight in Mbarara, not at the visitor's midnight.
 */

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
