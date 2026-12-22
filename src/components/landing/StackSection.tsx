import Wrapper from "@/components/fundations/containers/Wrapper";
import RevealWrapper from "@/components/global/RevealWrapper";
import { TECH_STACK, type StackTech } from "@/lib/stack";

/**
 * Homepage Tech Stack section — the tools actually used.
 *
 * ---------------------------------------------------------------------------
 * What was borrowed from the reference, and what was not
 * ---------------------------------------------------------------------------
 * Borrowed, closely:
 *   - a compact wrapping collection of small keycap-style items, in one `ul`
 *     with `flex-wrap` and a single consistent gap. No category columns, no
 *     prose lead-in, no prose-heavy capability matrix.
 *   - the keycap recipe itself: small radius, muted inset surface, hairline
 *     border, 12px mono label, and a sub-pixel inset highlight along the top
 *     edge that is far weaker in dark mode.
 *   - a small 16px logo per item, drawn from assets already committed.
 *   - the deliberately unassuming heading, set as a single muted label.
 *
 * Deliberately not borrowed:
 *   - each item being a link to vendor documentation. These items are static
 *     text, so a link would be decoration pretending to be a destination.
 *   - the hover / focus affordances that only make sense on a link. Because the
 *     items are not interactive, there is no hover state and no 44px target:
 *     padding-sized chips are the honest treatment, and padding fake click
 *     targets would misrepresent them.
 *   - the reference's own technology list, and its personal copy.
 *
 * ---------------------------------------------------------------------------
 * Replaces the logo marquee
 * ---------------------------------------------------------------------------
 * The previous implementation ran two infinite `animate-marquee` tracks inside a
 * `role="img"` wrapper, duplicated every logo so the loop could be seamless,
 * `aria-hidden` the whole track, and reveal each tool's name only on hover. Real
 * technologies were therefore invisible to assistive technology and to anyone not
 * actively hovering. There is no animation here at all, so nothing runs forever
 * and `prefers-reduced-motion` has nothing to override in this section.
 */
export default function StackSection() {
  return (
    <section id="stack" className="scroll-mt-24">
      <Wrapper variant="standard" className="pt-8 pb-16 md:pb-20">
        <RevealWrapper stagger={0.06}>
          <h2 className="font-mono text-xs font-normal uppercase tracking-[0.2em] text-text-muted">
            Tech Stack
          </h2>

          <p data-reveal className="mt-6 max-w-[54ch] text-sm leading-relaxed text-text-muted">
            Tools I&rsquo;ve worked with.
          </p>

          <ul data-reveal className="mt-8 flex flex-wrap gap-2">
            {TECH_STACK.map((tech) => (
              <li key={tech.id}>
                <TechChip tech={tech} />
              </li>
            ))}
          </ul>
        </RevealWrapper>
      </Wrapper>
    </section>
  );
}

/**
 * One technology keycap.
 *
 * Static, so it is a `<span>`, not a link or button: there is no interaction to
 * expose, no `tabIndex`, no hover, and no pointer affordance. Padding alone sets
 * the size.
 *
 * The logo is decorative and always `alt=""` / `aria-hidden`, so the technology
 * name is announced from the adjacent text. The chip height and padding are
 * identical whether or not a logo exists, which is why a text-only chip for a
 * technology with no committed asset looks like the rest.
 */
function TechChip({ tech }: { tech: StackTech }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-border-subtle bg-surface-inset px-2.5 py-1 font-mono text-xs text-text-secondary shadow-[inset_0_0.7px_0_0_rgb(255_255_255/0.75)] dark:shadow-[inset_0_0.7px_0_0_rgb(255_255_255/0.12)]">
      {tech.icon ? (
        <img
          src={tech.icon}
          alt=""
          aria-hidden="true"
          width={14}
          height={14}
          className={`size-3.5 shrink-0 object-contain${tech.darkInvert ? " dark:invert" : ""}`}
        />
      ) : null}
      {tech.title}
    </span>
  );
}
