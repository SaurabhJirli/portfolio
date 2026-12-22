import Wrapper from "@/components/fundations/containers/Wrapper";
import { BlurShimmerText } from "@/components/blur-shimmer-text";
import HeroEntrance from "@/components/landing/HeroEntrance";
import { SITE_EMAIL_HREF, SITE_GITHUB_URL } from "@/lib/site";

/**
 * Editorial intro — a profile, not a cover.
 *
 * Server component. The only client code is the entrance timeline in
 * `HeroEntrance` and the rotating identity line in `blur-shimmer-text`; all copy
 * and markup below is server-rendered.
 *
 * ---------------------------------------------------------------------------
 * Structure, taken from the reference rather than invented
 * ---------------------------------------------------------------------------
 * The reference homepage renders, in order:
 *
 *   ProfileHeader  avatar, name (h2), then BlurShimmerText under it
 *   Overview       one plain muted paragraph
 *   Projects …
 *
 * There is no oversized headline anywhere in it. The identity is a name and a
 * rotating line; everything else is prose at reading size. This section follows
 * that shape:
 *
 *   identity    the rotating line, the only moving thing up here
 *   lead        one sentence at `text-xl`–`text-3xl`
 *   detail      a paragraph in the secondary column
 *   actions     Email / GitHub, closed by a hairline
 *
 * Two earlier revisions of this file did the opposite: three display-scale lines
 * under a `max-w-[16ch]` cap, which re-wrapped into one word per line, and then a
 * two-line serif/sans slogan. Both were display treatments, and the second one
 * still read as a slogan rather than an introduction. Neither survives here.
 *
 * The one serif fragment in the lead sentence is the whole editorial device. The
 * sentence is set in the body face at a size a person would actually read, and
 * "something people can actually use" drops into Instrument Serif italic as a
 * small accent inside it. Personality comes from that contrast, the spacing and
 * the asymmetry — not from scale.
 *
 * ---------------------------------------------------------------------------
 * Who owns what, so nothing is said twice
 * ---------------------------------------------------------------------------
 *   header wordmark   Saurabh Jirli      the name
 *   identity line     what I work as     three rotating descriptors
 *   lead              what I do         one sentence
 *   detail            where             the domains, plainly
 *   #work             the record         companies, roles, dates
 *   #projects         the proof          what was built
 *
 * The name is not repeated — the sticky header sits directly above and prints it.
 * The location and timezone are not here; the Footer owns local time. Neither was
 * replaced with availability or an experience counter. The Hero states no number
 * of years and does not say "early in my career" or "still learning": the work on
 * this site is shipped, and a duration counter is a claim about time rather than
 * about what was built. `#work` and `#projects` carry the evidence.
 *
 * Deliberately absent: expert, specialist, architect, scalable, enterprise,
 * distributed, senior, seasoned, mastery. None is supported.
 */

/**
 * The rotating identity. Typed in normal casing because the phrases are, and at
 * `text-base`/`sm:text-lg` because the reference presents this as visible
 * profile copy — never as a `text-xs uppercase` eyebrow.
 *
 * `text-base` at the narrowest breakpoint is a fit calculation, not a demotion:
 * the longest phrase is "Software Development Engineer" (29 characters), roughly
 * 241px at 16px against 272px available inside a 320px viewport (`max-w-5xl`
 * minus `px-6` each side). `main` also carries `overflow-x-clip` as a backstop.
 */
const ROLE_LINES = [
  "Software Development Engineer",
  "Full-Stack Developer",
  "Backend \u00b7 Cloud \u00b7 IoT",
];

/**
 * The lead, split so one fragment can be set in the display face. The split is
 * at a phrase boundary, not mid-word, and the trailing fragment is short enough
 * to sit on a line of its own without producing a stranded word at 320px.
 */
const LEAD_BEFORE = "I\u2019m a Software Development Engineer who enjoys taking features from an idea to ";
const LEAD_EMPHASIS = "something people can actually use";
const LEAD_AFTER = ".";

const SUPPORT_COPY =
  "Most of my work is around backend services, APIs, data flows, and cloud integrations. I\u2019m also comfortable handling frontend features when the product needs it, so I can follow a feature across more than one layer.";

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading">
      <Wrapper
        variant="standard"
        /* No `min-h` and no `md:justify-end`.

           Both existed to hold an oversized headline inside a 60svh field, and
           with the display copy gone they only reserved empty viewport: at 900px
           the old minimum left roughly 400px of slack above a section that is now
           about as tall as its content. The intro is compact by measurement
           rather than by being squeezed.

           `pb-8` is unchanged and load-bearing — the space between this section
           and Projects is the SUM of that and Projects' own `pt-10`, and the
           approved 72px handoff (32 + 40) is what keeps the page continuous. Top
           padding carries the only vertical air the section needs. */
        className="flex flex-col pt-16 pb-8 sm:pt-20 md:pt-24"
      >
        <HeroEntrance>
          {/* ---- identity ---- */}
          <h1 id="hero-heading" data-hero-reveal className="min-w-0">
            <BlurShimmerText
              texts={ROLE_LINES}
              blur={4}
              interval={2}
              className="font-sans text-base font-medium tracking-tight text-text-primary sm:text-lg"
            />
          </h1>

          {/* ---- the lime rule ----
              The one signature detail. With the slogan gone there is nothing
              marking the shift from identity to statement, and this is the
              smallest mark that can do it: an existing token, one accent rule.
              It replaces the previous `BACKEND → DATA → INTERFACE` rail, which was
              an extra idea competing with the prose rather than supporting it. */}
          <span
            aria-hidden="true"
            data-hero-reveal
            className="mt-6 block h-px w-10 bg-text-accent"
          />

          {/* ---- lead ----
              A `<p>`, not a heading. The section's only heading is the `<h1>`
              above, which holds the identity line; the lead is prose that follows
              it, so it stays out of the document outline. It is sized for reading
              rather than for impact, and the display face appears once, inside
              the sentence. */}
          <p
            data-hero-reveal
            className="mt-6 max-w-[46ch] text-xl leading-snug tracking-tight text-text-primary text-pretty sm:text-2xl md:text-3xl"
          >
            {LEAD_BEFORE}
            <em className="font-display italic text-text-primary">
              {LEAD_EMPHASIS}
            </em>
            {LEAD_AFTER}
          </p>

          {/* ---- detail, offset into the secondary column ---- */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-12">
            <p
              data-hero-reveal
              className="max-w-[54ch] text-base leading-relaxed text-text-secondary text-pretty md:col-span-7 md:col-start-6 md:text-lg"
            >
              {SUPPORT_COPY}
            </p>
          </div>

          {/* ---- actions ---- */}
          <div
            data-hero-reveal
            className="mt-10 flex flex-col gap-1 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <Action href={SITE_EMAIL_HREF} external={false}>
              Email me
            </Action>
            <Action href={SITE_GITHUB_URL} external>
              GitHub
            </Action>
          </div>
        </HeroEntrance>
      </Wrapper>
    </section>
  );
}

/**
 * Restrained text action. Not a Button: the primitive's smallest size is below
 * the 44px target and its filled variants read as SaaS calls-to-action, which
 * this intro is not.
 */
function Action({
  href,
  external = false,
  children,
}: {
  href: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      className="group inline-flex min-h-[2.75rem] items-center gap-2 text-sm text-text-secondary transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
    >
      <span className="border-b border-transparent pb-px transition-colors duration-(--duration-quick) ease-standard group-hover:border-current">
        {children}
      </span>
      {external ? (
        <span
          aria-hidden="true"
          className="text-text-accent transition-transform duration-(--duration-base) ease-standard group-hover:translate-x-0.5"
        >
          &#8597;
        </span>
      ) : null}
      {external ? <span className="sr-only">(opens in a new tab)</span> : null}
    </a>
  );
}
