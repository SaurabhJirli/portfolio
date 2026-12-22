import { formatMonthYear, initialsOf, isOngoing, toWorkCompany, type WorkFrontmatter } from "@/lib/work";
import type { ContentEntry } from "@/lib/content";

/**
 * Employment record, rendered for the `/work` index.
 *
 * This route is a CLEANUP CANDIDATE and is deliberately not promoted from
 * anywhere. The homepage `#work` section is the canonical experience: it already
 * carries company, location, role, dates, summary, responsibilities, shipped work
 * and technologies inline, so this page adds nothing today.
 *
 * A dedicated `/work` archive earns its place only once there are enough
 * companies or roles that the homepage intentionally shows a subset — the same
 * rule that governs the `/projects` index.
 *
 * Because of that, this card is NOT a link. There is no detail route to link to,
 * and turning the card into a link to the homepage section would just be a
 * second, worse route to information the visitor already has.
 *
 * Reads the same frontmatter as the homepage section, so the two cannot disagree.
 */
export default function WorkCard({ post }: { post: ContentEntry<WorkFrontmatter> }) {
  const company = toWorkCompany(post);
  const role = company.roles[0];

  const startLabel = formatMonthYear(role.start);
  const endLabel = isOngoing(role.end, role.ongoing)
    ? "Present"
    : formatMonthYear(role.end);

  return (
    <article className="flex h-full flex-col justify-between gap-6 border border-border-subtle bg-surface p-6 sm:p-8">
      <div>
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-6 shrink-0 select-none items-center justify-center rounded-full border border-border-subtle bg-surface-inset font-mono text-[9px] leading-none text-text-muted"
          >
            {initialsOf(company.name)}
          </span>

          <h3 className="min-w-0 font-medium tracking-tight text-text-primary">
            {company.name}
          </h3>

          {company.current ? (
            <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-text-accent" />
              Current
            </span>
          ) : null}
        </div>

        {role.title ? (
          <p className="mt-3 text-sm text-text-secondary">{role.title}</p>
        ) : null}

        <p className="mt-2 font-mono text-xs text-text-muted">
          {company.location}
          {company.location && (startLabel || endLabel) ? (
            <span aria-hidden="true"> &middot; </span>
          ) : null}
          {startLabel && endLabel ? `${startLabel} \u2014 ${endLabel}` : null}
        </p>

        {role.summary ? (
          <p className="mt-4 max-w-[48ch] text-sm leading-relaxed text-text-secondary">
            {role.summary}
          </p>
        ) : null}
      </div>
    </article>
  );
}
