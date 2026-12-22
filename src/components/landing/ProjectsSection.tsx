import Wrapper from "@/components/fundations/containers/Wrapper";
import RevealWrapper from "@/components/global/RevealWrapper";
import ProjectRow, {
  type ProjectData,
} from "@/components/projects/ProjectRow";
import { getCollection, filterVisible, sortByDateDesc } from "@/lib/content";

/**
 * Homepage Projects section — engineering projects and case studies.
 *
 * Terminology: "Projects" means project/case-study work. "Work" means
 * professional employment and is owned by a different section. The two are
 * never used interchangeably.
 *
 * Hidden entries are dropped by `filterVisible`, so only published projects
 * appear here.
 *
 * ---------------------------------------------------------------------------
 * When does an index page become worth linking?
 * ---------------------------------------------------------------------------
 * Right now every visible project fits on the homepage, so this section IS the
 * complete project list. There is therefore:
 *
 *   - no "Selected builds" language (it would be inaccurate), and
 *   - no "All Projects" link (it would only duplicate this list).
 *
 * Each row links straight to its case study, which is the useful action.
 *
 * If the collection grows past what the homepage should show, revisit both:
 * a subset may then be labelled as selected, and /projects becomes a real
 * archive index that earns its place in the primary nav and the command
 * palette. /projects still exists and is reachable by direct URL until then.
 *
 * Do not reintroduce the legacy presentation from /projects — the rounded
 * project cards, the "Selected work" banner, the fabricated FLOW_NODES /
 * "System flow" diagram, and the large status pills are all scheduled for
 * removal in the interior-page cleanup phase.
 *
 * ---------------------------------------------------------------------------
 * Structure: one frame for the collection, not one per row
 * ---------------------------------------------------------------------------
 * The whole set of projects is drawn as a single technical-drawing
 * registration: one hairline across the top, one divider beneath each row, a
 * closing hairline beneath the last row, and four corner marks on the outside
 * of the collection. Nothing is filled, rounded, shadowed or lifted — the
 * structure is carried entirely by hairlines, the corner marks and spacing.
 *
 * This is deliberate. Framing only the first project made it read as "the real
 * project" with the rest as leftover content, which misrepresented two equal
 * members of one index. The marks now belong to the collection, so they
 * reinforce that it is a single set. (`CommandBar` is the other and only other
 * approved use of this motif.)
 *
 * The marks are decorative: aria-hidden, roughly 8px, and low contrast. They
 * shrink on narrow screens so they never crowd the content.
 */
export default async function ProjectsSection() {
  const projects = filterVisible(
    sortByDateDesc(await getCollection<ProjectData>("projects"))
  );

  return (
    <section id="projects" className="scroll-mt-24">
      {/* Asymmetric section padding. This is the one deliberate exception to the
          `py-24 md:py-32` rhythm, because it directly follows the Hero and the
          two paddings used to stack into ~224px of dead space. Top padding is
          held at 40px (pairing with the Hero's 32px bottom for a ~72px
          handoff).

          Bottom padding is now 64/80px rather than 96/128px. Work is the next
          section and adds 32px on top, so the break reads as ~96px (base) /
          ~112px (md) instead of the ~240px this boundary used to have. The
          neighbours' paddings are always reasoned about as one combined gap —
          see the comment in `WorkSection`. */}
      <Wrapper variant="standard" className="pt-10 pb-16 md:pb-20">
        <RevealWrapper stagger={0.08}>
          <p
            data-reveal
            className="font-mono text-xs uppercase tracking-[0.2em] text-text-muted"
          >
            Projects
          </p>

          {projects.length > 0 ? (
            /* The collection frame. `border-t` is the single top hairline; each
               row supplies the divider below itself, so the last row's `border-b`
               is the closing hairline. No padding, no background, no rounding. */
            <div className="relative mt-10 border-t border-border-subtle">
              <Corner className="-top-px left-0 border-l border-t" />
              <Corner className="-top-px right-0 border-r border-t" />
              <Corner className="-bottom-px left-0 border-l border-b" />
              <Corner className="-bottom-px right-0 border-r border-b" />

              {projects.map((post, i) => (
                <ProjectRow
                  key={post.slug}
                  post={post}
                  index={i}
                  featured={i === 0}
                />
              ))}
            </div>
          ) : null}
        </RevealWrapper>
      </Wrapper>
    </section>
  );
}

/**
 * One technical-drawing registration mark, sized in half-rem so it scales with
 * the root font size rather than staying a fixed 8px.
 *
 * 6px below the `sm` breakpoint, 8px from `sm` up, and `border-text-primary/40`
 * keeps it below the contrast floor of any text it sits beside.
 */
function Corner({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute size-1.5 border-text-primary/40 sm:size-2 ${className}`}
    />
  );
}
