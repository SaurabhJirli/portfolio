import Link from "next/link";
import type { Route } from "next";
import type { ContentEntry } from "@/lib/content";

export type ProjectData = {
  title?: string;
  subtitle?: string;
  pubDate?: string;
  status?: string;
  /** Read by `filterVisible`; a hidden project is kept in content but unpublished. */
  hidden?: boolean;
  /** Engineering domain, e.g. ["Backend", "IoT"]. */
  category?: string[];
  /** Short selection for listings. The project's markdown body keeps the full stack. */
  stack?: string[];
};

/** The only status value in use today. Rendered honestly, never implied. */
function statusLabel(status?: string): string | null {
  if (!status) return null;
  const s = status.toLowerCase();
  if (s === "wip") return "WIP";
  return status;
}

/** Year derived from `pubDate`; no dedicated year field exists in the content. */
function yearOf(pubDate?: string): string | null {
  if (!pubDate) return null;
  const date = new Date(pubDate);
  if (Number.isNaN(date.getTime())) return null;
  return String(date.getFullYear());
}

/**
 * One project, as a row in a shared index.
 *
 * The row deliberately owns NO frame of its own. The collection around it
 * (`landing/ProjectsSection`) supplies one top hairline, one divider per row
 * boundary and one bottom hairline, plus the four shared corner marks. Every
 * entry therefore reads as an equal member of one index, instead of one
 * project appearing framed and the others looking like leftover content.
 *
 * The `border-b` here is the divider *beneath* this row; on the final row it
 * doubles as the collection's closing hairline. That is why it is kept on every
 * row rather than removed with `last:` — and why hover strengthens the line
 * below the row, which works identically for the last row too.
 *
 * The whole row is a single semantic link to the project detail page. There are
 * no nested interactive elements: status and metadata are inert text.
 */
export default function ProjectRow({
  post,
  index,
  featured = false,
}: {
  post: ContentEntry<ProjectData>;
  index: number;
  featured?: boolean;
}) {
  const { title, subtitle, pubDate, status, category, stack } = post.data;

  const year = yearOf(pubDate);
  const statusText = statusLabel(status);
  const tech = [...(category ?? []), ...(stack ?? [])].filter(Boolean);
  const number = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={`/projects/${post.slug}` as Route}
      data-reveal
      className={`group block border-b border-border-subtle transition-colors duration-(--duration-base) ease-standard hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent ${
        featured ? "py-9 md:py-12" : "py-8 md:py-10"
      }`}
    >
      <div className="grid grid-cols-[auto_1fr] gap-x-4 md:grid-cols-[2.75rem_minmax(0,1fr)_auto] md:gap-x-8">
        {/* index */}
        <span
          className="col-start-1 row-start-1 self-start pt-1 font-mono text-xs tracking-[0.2em] text-text-accent transition-transform duration-(--duration-base) ease-standard group-hover:translate-x-0.5"
        >
          {number}
        </span>

        {/* year + status — top right on both breakpoints */}
        <div className="col-start-2 row-start-1 flex items-baseline justify-end gap-3 md:col-start-3">
          {year ? (
            <span className="font-mono text-xs tabular-nums text-text-muted">
              {year}
            </span>
          ) : null}
          {statusText ? (
            <span className="flex items-center gap-1.5 font-mono text-xs text-text-muted">
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-text-accent"
              />
              {statusText}
            </span>
          ) : null}
        </div>

        {/* content */}
        <div className="col-span-2 row-start-2 mt-3 md:col-span-1 md:col-start-2 md:row-start-1 md:mt-0">
          <h3
            className={`font-display tracking-tight text-text-primary transition-colors duration-(--duration-base) ease-standard group-hover:text-text-accent ${
              featured ? "text-2xl sm:text-3xl md:text-4xl" : "text-xl sm:text-2xl md:text-3xl"
            }`}
          >
            {title}
          </h3>

          {subtitle ? (
            <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-text-secondary md:text-base">
              {subtitle}
            </p>
          ) : null}

          {tech.length > 0 ? (
            <p className="mt-4 max-w-[70ch] font-mono text-xs leading-relaxed text-text-muted">
              {tech.join("  ·  ")}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
