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
      <svg
        aria-hidden="true"
        viewBox="-14 -14 28 28"
        className="h-3.5 w-3.5 drop-shadow-[0_0_5px_rgba(255,200,110,0.8)]"
      >
        <path
          d="M0,-13L3.17,-4.37L12.36,-4.02L5.14,1.67L7.64,10.52L0,5.4L-7.64,10.52L-5.14,1.67L-12.36,-4.02L-3.17,-4.37Z"
          fill="rgba(255,214,120,0.85)"
          stroke="#ffe2a0"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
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
