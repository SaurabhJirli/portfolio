import Wrapper from "@/components/fundations/containers/Wrapper";
import RevealWrapper from "@/components/global/RevealWrapper";
import CompanyGroup from "@/components/work/CompanyGroup";
import { getCollection, filterVisible, sortByDateDesc } from "@/lib/content";
import { toWorkCompany, type WorkFrontmatter } from "@/lib/work";

/**
 * Homepage Work section — professional employment and experience.
 *
 * TERMINOLOGY: "Work" means employment. Engineering projects and case studies
 * belong to `landing/ProjectsSection` and are never described as work.
 *
 * ---------------------------------------------------------------------------
 * The canonical experience — no separate detail page
 * ---------------------------------------------------------------------------
 * This section IS the employment record. Company, location, role, dates, summary,
 * day-to-day responsibilities, shipped work and technologies are all available
 * here, so a visitor never has to leave the homepage to understand the role.
 *
 * There is deliberately no `/work/[...slug]` route. It was built in Phase 4 and
 * removed once it became clear it only restated this section. Content living in
 * Markdown does not imply a public detail route: `work/1.md` is the source of
 * truth for THIS section, and the `/work` index reads the same frontmatter.
 *
 * The `/projects` index follows the same rule — an index earns its place only
 * when it holds something the homepage does not show.
 *
 * ---------------------------------------------------------------------------
 * Single source of truth
 * ---------------------------------------------------------------------------
 * This component holds NO employment facts. Role, company, location, dates and
 * status are all read from `src/content/work/*.md` frontmatter via
 * `toWorkCompany`, which tolerates every field being absent. The copy that used
 * to be hardcoded here (company, role, location, "October 2024 — Present",
 * "Current position") now lives in `work/1.md`. Nothing is duplicated between
 * the component and the content.
 *
 * ---------------------------------------------------------------------------
 * Section spacing
 * ---------------------------------------------------------------------------
 * Top padding is 32px on purpose. The space above this heading is the SUM of
 * Projects' bottom padding and this section's top padding, so the two are
 * reasoned about together: Projects ends at 80px (md) and Work adds 32px, for a
 * ~112px break.
 *
 * Bottom padding is 64/80px, matching the rhythm every section after this one
 * uses. It used to be 96/128px, which combined with the previous About section's
 * full-viewport treatment and `py-24` to produce a ~240px dead zone. Every
 * homepage boundary is now one 64+32 = ~96px (base) / 80+32 = ~112px (md)
 * transition, so the page reads as one document rather than a stack of slides.
 *
 * The previous treatment — `min-h-[calc(100svh-80px)]` plus `bg-surface-inset` —
 * is gone. It reserved a full viewport of height for one role and broke
 * sibling consistency with Projects, which sits on the canvas.
 */
export default async function WorkSection() {
  const entries = filterVisible(
    sortByDateDesc(await getCollection<WorkFrontmatter>("work"))
  );
  const companies = entries.map(toWorkCompany);

  return (
    <section id="work" className="scroll-mt-24">
      <Wrapper variant="standard" className="pt-8 pb-16 md:pb-20">
        <RevealWrapper stagger={0.08}>
          {/* An <h2>, not a <p>: Projects uses a bare <p> eyebrow, which leaves a
              heading level skipped between the hero <h1> and each project <h3>.
              Work does not repeat that — it is h2 section, h3 company, h4 role,
              h5 panel section. */}
          <h2 className="font-mono text-xs font-normal uppercase tracking-[0.2em] text-text-muted">
            Work
          </h2>

          {companies.length > 0 ? (
            /* `divide-y` draws a hairline between employers and nothing at all
               when there is only one, so a second company needs no code change. */
            <div className="mt-10 divide-y divide-border-subtle">
              {companies.map((company) => (
                <CompanyGroup
                  key={company.slug}
                  company={company}
                  className="py-8 first:pt-0 last:pb-0"
                />
              ))}
            </div>
          ) : null}
        </RevealWrapper>
      </Wrapper>
    </section>
  );
}
