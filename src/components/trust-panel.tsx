/**
 * The wide panel that closes Why Trust Us: experience figure, quote, and a
 * row of client logos. `Bento Grid / Cards`, 1344x268 in the design.
 *
 * The build had this as a bare `border-t` with two paragraphs, which is 268px
 * of the section's 548px shortfall on its own.
 *
 * ON THE LOGOS: these are TAK's real clients, each one a project on the
 * Portfolio page (confirmed by Martin, 2026-12-23). They replace the
 * Google / Pinterest / Stripe / reddit / Spotify wordmarks that came over from
 * the design mockup, which visitors read as TAK's clients and were not.
 * Each logo is the client's own artwork, trimmed and sized to 112px tall
 * (2x the 56px it shows at), kept in its own colours, with the client's name
 * beneath it. Projector23's mark is white, so it alone takes `dark-logo` to
 * turn dark in the light theme.
 */

const CLIENT_MARKS: {
  name: string;
  src: string;
  w: number;
  h: number;
  /** White artwork that needs inverting in the light theme. */
  invertInLight?: boolean;
}[] = [
  { name: "Projector23", src: "/clients/projector23.png", w: 125, h: 112, invertInLight: true },
  { name: "St. Teresa Education Centre", src: "/clients/st-teresa.png", w: 103, h: 112 },
  { name: "St. Paul's Senior Secondary School", src: "/clients/st-pauls.png", w: 82, h: 112 },
  { name: "Tasse FM", src: "/clients/tasse-fm.png", w: 112, h: 112 },
  { name: "Desn", src: "/clients/desn.png", w: 96, h: 112 },
  { name: "Telxul", src: "/clients/telxul.png", w: 398, h: 112 },
];

export default function TrustPanel({
  years = "7+ Years",
  yearsLabel = "Industry Experience",
  quote = "Innovating the Future, One Solution at a Time.",
}: {
  years?: string;
  yearsLabel?: string;
  quote?: string;
}) {
  return (
    <div className="relative mt-[34px] flex flex-col justify-center overflow-hidden rounded-2xl border border-border-subtle bg-elevated px-5 py-8 sm:px-8 sm:py-10 md:min-h-[365px] lg:px-10 lg:py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--text-accent) 10%, transparent) 0%, transparent 70%)",
          filter: "blur(50px)",
        }}
      />

      <div className="relative flex flex-col gap-8 md:flex-row md:items-start">
        {/* The vertical rule is the divider in the reference, not a border on
            the quote: it stops at the block's height rather than the row's. */}
        <div className="shrink-0 md:w-[240px] md:border-r md:border-border-subtle md:pr-10">
          <p className="font-display m-0 text-[2.25rem] font-bold leading-none">
            {years}
          </p>
          <p className="font-mono-eyebrow m-0 mt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">
            {yearsLabel}
          </p>
        </div>

        {/* Capped at 700 so it wraps to two lines as the reference sets it.
            Left to fill the row it sits on one line, which is 48px shorter and
            reads as a caption rather than as the panel's headline. */}
        <blockquote className="font-display m-0 max-w-[700px] text-[2.1rem] font-bold leading-[1.2] text-text-accent">
          &ldquo;{quote}&rdquo;
        </blockquote>
      </div>

      {/* The row travels horizontally rather than sitting still (KingFizzy,
          2026-08-10). The list is rendered twice into one track; the second
          copy is aria-hidden so a screen reader is not read five duplicate
          client names. The panel's own `overflow-hidden` clips the track, and
          the mask fades both ends so a logo dissolves at the edge instead of
          being sliced by the panel border. */}
      <p className="font-mono-eyebrow relative m-0 mt-12 text-[11px] font-medium tracking-[0.16em] text-text-accent uppercase lg:mt-[64px]">
        Clients we&rsquo;ve built for
      </p>
      <div
        className="relative mt-6 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
        }}
      >
        <ul className="tak-marquee-x m-0 flex w-max list-none items-center p-0">
          {[0, 1].map((copy) =>
            CLIENT_MARKS.map((mark) => (
              <li
                key={`${copy}-${mark.name}`}
                className="flex shrink-0 flex-col items-center gap-3 px-8 sm:px-10"
                aria-hidden={copy === 1 || undefined}
              >
                {/* Every logo sits in the same-height box so the names line
                    up. A wide mark is drawn shorter than a square one
                    (height / sqrt(aspect)), so each carries about the same
                    visual weight instead of the widest one dominating. */}
                <span className="flex h-[48px] items-center [--logo-h:48px] sm:h-[56px] sm:[--logo-h:56px]">
                  <img
                    src={mark.src}
                    alt=""
                    width={mark.w}
                    height={mark.h}
                    loading="lazy"
                    decoding="async"
                    style={{
                      height: `calc(var(--logo-h) * ${(1 / Math.sqrt(Math.max(mark.w / mark.h, 1))).toFixed(3)})`,
                    }}
                    className={`w-auto ${mark.invertInLight ? "dark-logo" : ""}`}
                  />
                </span>
                <span className="font-mono-eyebrow whitespace-nowrap text-[10px] tracking-[0.16em] text-text-muted uppercase">
                  {mark.name}
                </span>
              </li>
            )),
          )}
        </ul>
      </div>
    </div>
  );
}
