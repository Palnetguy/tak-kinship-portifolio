import { type ReactNode } from "react";

/**
 * The page's one layout primitive.
 *
 * `max-w-[1344px]` with `px-12` (48px) is measured, not chosen: every "Main
 * Container" in the Figma file is 1344 wide inside the 1440 frame, and the
 * card grids independently confirm it (portfolio columns run 47.8 to 1390.8).
 *
 * On smaller screens the side gutter steps down (20px phone, 32px tablet) and
 * the vertical padding scales with the viewport, so a 200px desktop gap
 * becomes about 90px on a phone instead of a screenful of nothing.
 *
 * `relative` so decorative layers (components/decor.tsx) can be absolutely
 * positioned against the section they belong to. `isolate` keeps their
 * stacking contained, so a glow can never paint over the next section.
 */
/** Design px at the 1440 frame, scaled down with the viewport to a floor of
 *  45% (so 200 → 90 on a phone, 60 → 27). Exact at 1440 and above. */
function fluid(px: number) {
  if (!px) return 0;
  const floor = Math.round(px * 0.45);
  return `clamp(${floor}px, ${((px / 1440) * 100).toFixed(3)}vw, ${px}px)`;
}

export default function Section({
  className = "",
  id,
  pt = 60,
  pb = 200,
  minHeight,
  children,
}: {
  className?: string;
  id?: string;
  /**
   * Vertical padding, in design px, measured per section off Home.png rather
   * than set to one house value. The reference is NOT uniform: top padding is
   * 60 almost everywhere (Services 59.8, Process 60.0, Portfolio 60.0, Trust
   * 59.8) but bottom padding runs from 160 on Problem to 242 on Connect. A
   * single `py` value was worth ~70px of error per section, in alternating
   * directions, which is why some sections measured short and others long.
   */
  pt?: number;
  pb?: number;
  /** Design-px floor for the section, used where the reference sets one. */
  minHeight?: number;
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`relative isolate mx-auto max-w-[1344px] px-5 sm:px-8 lg:px-12 ${className}`}
      style={{ paddingTop: fluid(pt), paddingBottom: fluid(pb), minHeight }}
    >
      {children}
    </section>
  );
}
