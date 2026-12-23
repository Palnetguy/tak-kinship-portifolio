"use client";

import { REPLAY_EVENT } from "@/components/season-intro-controller";

/**
 * The one line the season leaves behind on the homepage once the intro has
 * played. Hidden unless html[data-season] is set (see season-intro.tsx), so it
 * needs no date logic of its own and never renders out of season.
 */
export default function SeasonNote() {
  return (
    <p className="tak-season-note font-mono-eyebrow m-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium uppercase tracking-[0.16em] text-text-accent">
      <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--text-accent)] shadow-[0_0_8px_var(--text-accent)]" />
      <span data-for="christmas">Merry Christmas from Kakoba, Mbarara</span>
      <span data-for="new-year">Happy New Year from Kakoba, Mbarara</span>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}
        className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-[11px] normal-case tracking-normal text-text-muted underline decoration-dotted underline-offset-4 hover:text-text-primary"
      >
        Switch the lights on again
      </button>
    </p>
  );
}
