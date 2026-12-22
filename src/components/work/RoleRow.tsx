"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import ChevronRight from "@/components/fundations/icons/ChevronRight";
import TechGroups from "@/components/work/TechGroups";
import { formatMonthYear, isOngoing, type WorkRole } from "@/lib/work";

/**
 * One role inside a company group, with a collapsible detail panel.
 *
 * Interaction model borrowed from the reference: the whole collapsed block stays
 * useful on its own (title, dates, one-line summary) and a real button reveals
 * the longer material.
 *
 * Three deliberate departures from the reference:
 *
 *   1. The panel is a dependency-free CSS `grid-template-rows: 0fr -> 1fr`
 *      transition, not a `Collapsible` primitive, and not a fixed `max-height`.
 *      Nothing to install, and no magic number to go stale when copy changes.
 *   2. The collapsed panel is `inert`, so its text is removed from the
 *      accessibility tree and from the tab order while it is invisible. A
 *      zero-height `overflow-hidden` panel would otherwise still contain
 *      focusable content.
 *   3. The trigger is the explicit "Details" row rather than the entire header.
 *      The title, dates and summary stay plain text, so they are read as prose
 *      instead of behaving as one large button.
 *
 * ---------------------------------------------------------------------------
 * This panel is the whole detail experience
 * ---------------------------------------------------------------------------
 * There is no per-role detail route. Company, dates, summary, responsibilities,
 * shipped work and technologies are all reachable from this one disclosure, so a
 * visitor never leaves the homepage to understand the role. There is deliberately
 * no "Full record" link: a page restating this panel would be pure duplication.
 *
 * The spine node is NOT rendered here — `CompanyGroup` owns the grid, and
 * places the node alongside this row. See the comment there.
 */
export default function RoleRow({
  role,
  isLast = false,
  className,
  gridRow,
}: {
  role: WorkRole;
  /** Suppresses the trailing gap under the final role in a company group. */
  isLast?: boolean;
  className?: string;
  /** 1-based row in the company grid, so the spine can align node to content. */
  gridRow: number;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const triggerId = useId();

  const hasDetails =
    role.dayToDay.length > 0 ||
    role.highlights.length > 0 ||
    role.stackGroups.length > 0 ||
    Boolean(role.takeaway);

  const startLabel = formatMonthYear(role.start);
  const endLabel = isOngoing(role.end, role.ongoing)
    ? "Present"
    : formatMonthYear(role.end);
  const endDateTime = isOngoing(role.end, role.ongoing) ? undefined : role.end;

  return (
    <div
      className={clsx(className, isLast ? "pb-0" : "pb-8")}
      style={{ gridRow: gridRow }}
    >
      <h4 className="text-base font-medium tracking-tight text-text-primary text-pretty sm:text-lg">
        {role.title}
      </h4>

      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-text-muted">
        {role.employmentType ? <span>{role.employmentType}</span> : null}
        {startLabel ? <time dateTime={role.start}>{startLabel}</time> : null}
        {startLabel && endLabel ? (
          <span aria-hidden="true">&mdash;</span>
        ) : null}
        {endLabel ? (
          endDateTime ? (
            <time dateTime={endDateTime}>{endLabel}</time>
          ) : (
            <span>{endLabel}</span>
          )
        ) : null}
      </p>

      {role.summary ? (
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-text-secondary">
          {role.summary}
        </p>
      ) : null}

      {hasDetails ? (
        <>
          <button
            type="button"
            id={triggerId}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className="group mt-4 flex w-full min-h-11 items-center justify-between border-t border-border-subtle pt-3 text-left text-xs font-mono uppercase tracking-[0.15em] text-text-muted transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
          >
            <span>Details</span>
            <ChevronRight
              size="sm"
              aria-hidden="true"
              className="shrink-0 transition-transform duration-(--duration-base) ease-standard group-aria-expanded:rotate-90 motion-reduce:transition-none"
            />
          </button>

          {/* 0fr -> 1fr is the only reliable dependency-free height transition:
              it animates to whatever height the content actually needs. */}
          <div
            id={panelId}
            role="region"
            aria-labelledby={triggerId}
            inert={!open}
            className={clsx(
              "grid transition-[grid-template-rows] duration-(--duration-base) ease-standard motion-reduce:transition-none",
              open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            )}
          >
            <div className="overflow-hidden">
              <div className="flex flex-col gap-6 pt-5">
                {role.dayToDay.length > 0 ? (
                  <Panel label="Day to day">
                    <RuleList items={role.dayToDay} />
                  </Panel>
                ) : null}

                {role.highlights.length > 0 ? (
                  <Panel label="Shipped">
                    <RuleList items={role.highlights} />
                  </Panel>
                ) : null}

                {role.stackGroups.length > 0 ? (
                  <Panel label="Technologies">
                    <TechGroups groups={role.stackGroups} />
                  </Panel>
                ) : null}

                {role.takeaway ? (
                  <Panel label="Takeaway">
                    <p className="max-w-[62ch] text-sm leading-relaxed text-text-secondary">
                      {role.takeaway}
                    </p>
                  </Panel>
                ) : null}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

function Panel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <h5 className="font-mono text-[11px] uppercase tracking-[0.15em] text-text-muted">
        {label}
      </h5>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

/**
 * Bulleted list, spaced rather than ruled.
 *
 * This previously used `divide-y`, giving every responsibility its own hairline.
 * That was one structural line too many: the section already carries the company
 * grouping, the career spine, the role hierarchy and the disclosure boundary, and
 * a rule after every sentence turned the panel into a ledger. A plain disc marker
 * with vertical spacing reads as a list without adding to that structure — the
 * same choice the reference makes in its expanded panel.
 *
 * The marker is muted and sized down so it stays subordinate to the text.
 */
function RuleList({ items }: { items: string[] }) {
  return (
    <ul className="ml-4 flex list-disc flex-col gap-2 marker:text-text-muted">
      {items.map((item) => (
        <li key={item} className="pl-1 text-sm leading-relaxed text-text-secondary">
          {item}
        </li>
      ))}
    </ul>
  );
}
