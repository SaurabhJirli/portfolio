import { Fragment } from "react";
import clsx from "clsx";
import RoleRow from "@/components/work/RoleRow";
import { initialsOf, type WorkCompany } from "@/lib/work";

/**
 * One employer, and the roles held there.
 *
 * ---------------------------------------------------------------------------
 * Career spine
 * ---------------------------------------------------------------------------
 * The spine is a single 1px rail in a two-column grid: column 1 is the rail
 * plus one node per role, column 2 is the role content. The rail is placed with
 * `row-span-full` (`grid-row: 1 / -1`), so it stretches across however many
 * roles exist without anyone updating a row count.
 *
 * The reference hides its spine when `positions.length <= 1`. That condition is
 * deliberately NOT copied: this portfolio currently has exactly one company and
 * one role, and hiding the structure there would leave the section with no spine
 * at all — the one place it most needs to prove the model. The rail renders
 * unconditionally, so the single-role case looks identical in structure to the
 * many-role case.
 *
 * The node carries a canvas-coloured ring so the rail appears to pass behind it
 * rather than through it. That is cheaper and more robust than the reference's
 * "paint the background over the line" overlay, and it needs no knowledge of
 * which node is last.
 *
 * ---------------------------------------------------------------------------
 * Sibling consistency
 * ---------------------------------------------------------------------------
 * A current role is metadata, not a different component. `RoleRow` is used for
 * every role; being current only changes the node colour and the "Present" end
 * of the period. Adding a second role or a second employer needs content, not
 * new markup.
 */
export default function CompanyGroup({
  company,
  className,
}: {
  company: WorkCompany;
  className?: string;
}) {
  const { name, location, current, roles } = company;
  const initials = initialsOf(name);

  return (
    <article className={className}>
      <header data-reveal className="flex items-start gap-3">
        {/*
          No real Touchcore logo exists in `public/`, and fabricating one would be
          dishonest, so this is a deliberately quiet fallback: a 24px tonal disc
          carrying the company initials. It is aria-hidden because the company
          name sits directly beside it as real text — the mark is decoration, not
          the identity.
        */}
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-6 shrink-0 select-none items-center justify-center rounded-full border border-border-subtle bg-surface-inset font-mono text-[9px] leading-none text-text-muted"
        >
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium tracking-tight text-text-primary sm:text-xl">
            <span className="min-w-0">{name}</span>
            {current ? <CurrentBadge /> : null}
          </h3>

          {location ? (
            <p className="mt-1 font-mono text-xs text-text-muted">{location}</p>
          ) : null}
        </div>
      </header>

      <div className="mt-7 grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 sm:gap-x-4">
        {/* The rail. `row-span-full` === `grid-row: 1 / -1`, so it spans every
            role row regardless of how many there are. */}
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 row-span-full flex justify-center"
        >
          <span className="w-px bg-border-subtle" />
        </span>

        {roles.map((role, index) => (
          <Fragment key={role.id}>
            {/* Node for this role, on the rail. */}
            <span
              aria-hidden="true"
              className="col-start-1 flex justify-center pt-2"
              style={{ gridRow: index + 1 }}
            >
              <span
                className={clsx(
                  "size-1.5 rounded-full ring-4 ring-canvas",
                  role.ongoing ? "bg-text-accent" : "bg-text-muted"
                )}
              />
            </span>

            <RoleRow
              role={role}
              isLast={index === roles.length - 1}
              className="col-start-2"
              gridRow={index + 1}
            />
          </Fragment>
        ))}
      </div>
    </article>
  );
}

/**
 * Current-employer indicator.
 *
 * A static accent dot plus the word "Current". The status is carried by the text,
 * so it survives greyscale, forced colours and colour-blindness — the dot is
 * reinforcement, not the signal. Deliberately not animated: the reference's
 * `animate-ping` is attention-seeking, and a static mark needs no
 * reduced-motion handling at all.
 */
function CurrentBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-text-muted">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-text-accent" />
      Current
    </span>
  );
}
