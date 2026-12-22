import clsx from "clsx";
import type { StackGroup } from "@/lib/work";

/**
 * Grouped technologies, rendered as restrained keycaps.
 *
 * The keycap treatment — mono, 12px, tight padding, small radius, inset surface,
 * hairline border, and a sub-pixel inset highlight along the top edge — is
 * borrowed from the reference implementation, along with its core constraint:
 * the highlight is far weaker in dark mode, where a bright top edge would read
 * as a bevel rather than a lit edge.
 *
 * Deliberate constraints:
 *   - no colourful pills, no technology logos
 *   - nothing louder than the role title it sits under
 *   - every technology name is real text inside a list item, so it is
 *     selectable, searchable and exposed to assistive technology. There is no
 *     `role="img"` wrapper and no `aria-hidden` around the names.
 */
export default function TechGroups({
  groups,
  className,
}: {
  groups: StackGroup[];
  className?: string;
}) {
  if (groups.length === 0) return null;

  return (
    <div className={clsx("flex flex-col gap-5", className)}>
      {groups.map((group) => (
        <div key={group.label} className="flex flex-col gap-2 sm:flex-row sm:gap-4">
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.15em] text-text-muted sm:w-28 sm:pt-1">
            {group.label}
          </span>

          <ul className="flex flex-wrap gap-1.5" aria-label={`${group.label} technologies`}>
            {group.items.map((item) => (
              <li key={item}>
                <span className="inline-flex items-center rounded-md border border-border-subtle bg-surface-inset px-2 py-0.5 font-mono text-xs text-text-secondary shadow-[inset_0_0.7px_0_0_rgb(255_255_255/0.75)] dark:shadow-[inset_0_0.7px_0_0_rgb(255_255_255/0.12)]">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
