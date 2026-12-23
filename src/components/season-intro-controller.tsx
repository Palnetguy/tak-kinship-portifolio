"use client";

import { useEffect } from "react";

/** Total length of each timeline in app/season.css, outro included. */
const DURATION_MS = { christmas: 13600, "new-year": 12000 } as const;
const SKIP_FADE_MS = 420;
export const REPLAY_EVENT = "tak:season-replay";

/**
 * Behaviour for the static intro in season-intro.tsx: ends it on time, lets
 * people skip it (button, Esc, or a click anywhere), remembers it for the
 * session, and replays it on request. Renders nothing.
 */
export default function SeasonIntroController() {
  useEffect(() => {
    const root = document.documentElement;
    let timer: number | undefined;

    const remember = () => {
      try {
        sessionStorage.setItem("tak:season-intro", "1");
      } catch {
        // Private mode: it simply plays again next visit.
      }
    };

    const end = () => {
      window.clearTimeout(timer);
      root.removeAttribute("data-season-intro");
      remember();
    };

    const skip = () => {
      if (root.getAttribute("data-season-intro") !== "play") return;
      window.clearTimeout(timer);
      root.setAttribute("data-season-intro", "leaving");
      timer = window.setTimeout(end, SKIP_FADE_MS);
    };

    const schedule = () => {
      const mode = root.getAttribute("data-season") as keyof typeof DURATION_MS | null;
      if (!mode || root.getAttribute("data-season-intro") !== "play") return;
      window.clearTimeout(timer);
      timer = window.setTimeout(end, DURATION_MS[mode] ?? 13600);
    };

    const replay = () => {
      if (!root.getAttribute("data-season")) return;
      window.clearTimeout(timer);
      root.removeAttribute("data-season-intro");
      // Force a style flush so the CSS animations start again from zero.
      void root.offsetWidth;
      root.setAttribute("data-season-intro", "play");
      window.scrollTo({ top: 0 });
      schedule();
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") skip();
    };
    const overlay = document.getElementById("tak-season-intro");

    schedule();
    overlay?.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);
    window.addEventListener(REPLAY_EVENT, replay);
    return () => {
      window.clearTimeout(timer);
      overlay?.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(REPLAY_EVENT, replay);
    };
  }, []);

  return null;
}
