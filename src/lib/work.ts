import type { ContentEntry } from "@/lib/content";

/**
 * Work = professional employment / experience.
 *
 * TERMINOLOGY: this module is about employment only. Engineering projects and
 * case studies live in the `projects` collection and are owned by
 * `landing/ProjectsSection`. The two words are never interchangeable, and
 * `#work` must never point at project work.
 *
 * ---------------------------------------------------------------------------
 * Frontmatter has no validation layer
 * ---------------------------------------------------------------------------
 * `getCollection` casts `matter(raw).data` straight to `T`, so every field below
 * is optional and a typo silently renders `undefined`. Nothing here may assume a
 * field exists: each consumer goes through the normalisers at the bottom of this
 * file, which coerce missing/odd values into something renderable. Field names
 * must match `.pages.yml`, because the Pages CMS writes these same files.
 *
 * ---------------------------------------------------------------------------
 * Shape of one entry
 * ---------------------------------------------------------------------------
 * An entry describes ONE employment at ONE company, and exposes it as a
 * single-element `roles` array. `CompanyGroup` takes `roles: WorkRole[]` rather
 * than a single role, so promoting a title to a second role — or adding a second
 * employer — needs no architectural change: only more content.
 */

export type StackGroup = {
  label: string;
  items: string[];
};

export type WorkFrontmatter = {
  /** Company name. `title` is the CMS primary field and is used as the fallback. */
  title?: string;
  subtitle?: string;
  pubDate?: string;
  /** Read by `filterVisible`; a hidden entry stays in content but unpublished. */
  hidden?: boolean;

  /* --- employment identity --- */
  company?: string;
  role?: string;
  location?: string;
  /** e.g. "Full-time". Unused today — do not invent a value. */
  employmentType?: string;
  /** "2024-10", or any string `new Date()` accepts. */
  start?: string;
  /** "2025-03". Omit, or set to "current", while the role is ongoing. */
  end?: string;
  current?: boolean;

  /* --- content, all migrated from the work markdown body --- */
  /** Falls back to `subtitle`, which already carries a one-line role summary. */
  summary?: string;
  /** Body section "What I do day-to-day". */
  dayToDay?: string[];
  /** Body section "Things I've shipped". */
  highlights?: string[];
  /** Body section "Tech I've used here", as label + items. */
  stackGroups?: StackGroup[];
  /** Body section "Takeaway". */
  takeaway?: string;
};

export type WorkRole = {
  id: string;
  title: string;
  employmentType?: string;
  start?: string;
  end?: string;
  /** True when the role has no end date, or is flagged `current: true`. */
  ongoing: boolean;
  summary?: string;
  dayToDay: string[];
  highlights: string[];
  stackGroups: StackGroup[];
  takeaway?: string;
};

export type WorkCompany = {
  slug: string;
  name: string;
  location?: string;
  current: boolean;
  roles: WorkRole[];
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * "2024-10" -> "Oct 2024". Also accepts a full ISO date, falling back to the raw
 * string rather than rendering "Invalid Date" if nothing parses.
 */
export function formatMonthYear(value?: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();

  const iso = /^(\d{4})-(\d{1,2})$/.exec(trimmed);
  if (iso) {
    const month = MONTHS[Number(iso[2]) - 1];
    return month ? `${month} ${iso[1]}` : `${iso[1]}`;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return `${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}`;
  }
  return trimmed;
}

/**
 * A role is ongoing when it is explicitly flagged current, or simply has no end
 * date. `end: "current"` is also accepted so the field can be written either way.
 */
export function isOngoing(end?: string, current?: boolean): boolean {
  if (current) return true;
  if (!end) return true;
  return end.trim().toLowerCase() === "current";
}

/** "Oct 2024 — Present" / "Oct 2024 — Mar 2025". Null when neither end is known. */
export function formatPeriod(start?: string, end?: string): string | null {
  const from = formatMonthYear(start);
  const to = isOngoing(end) ? "Present" : formatMonthYear(end);
  if (!from && !to) return null;
  if (!from) return to;
  if (!to) return from;
  return `${from} \u2014 ${to}`;
}

/** Up to two uppercase initials for the company fallback mark. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/** Coerce a YAML-ish list into a clean string array. Tolerates absent fields. */
function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Coerce `stackGroups` into `{label, items}[]`, dropping malformed entries. */
function toStackGroups(value: unknown): StackGroup[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const group = raw as { label?: unknown; items?: unknown; name?: unknown };
    const label = typeof group.label === "string" ? group.label.trim() : "";
    const items = toStringList(group.items);
    // A group with no items carries no information, and a group with no label
    // would render an orphaned row of keycaps.
    return label && items.length > 0 ? [{ label, items }] : [];
  });
}

/**
 * Normalise one work entry into a company plus its roles.
 *
 * The career spine, the disclosure and the keycaps are all driven from this, so
 * an entry missing every optional field still renders a company name, a role
 * title and a spine rather than collapsing the layout.
 */
export function toWorkCompany(entry: ContentEntry<WorkFrontmatter>): WorkCompany {
  const data = entry.data;
  const name = (data.company ?? data.title ?? "").trim();
  // `current` is typed boolean and the schema declares it boolean. gray-matter can
  // still hand back the string "true" if a file is hand-edited, so normalise both
  // rather than silently rendering a closed role. This mirrors the defensive
  // `toStringList` / `toStackGroups` handling below: no field is trusted.
  const rawCurrent: unknown = data.current;
  const current = rawCurrent === true || rawCurrent === "true";
  const start = data.start ?? data.pubDate;

  const role: WorkRole = {
    id: `${entry.slug}-role-0`,
    title: (data.role ?? "").trim(),
    employmentType: data.employmentType?.trim() || undefined,
    start,
    end: data.end,
    ongoing: isOngoing(data.end, current),
    summary: (data.summary ?? data.subtitle ?? "").trim() || undefined,
    dayToDay: toStringList(data.dayToDay),
    highlights: toStringList(data.highlights),
    stackGroups: toStackGroups(data.stackGroups),
    takeaway: data.takeaway?.trim() || undefined,
  };

  return { slug: entry.slug, name, location: data.location?.trim() || undefined, current, roles: [role] };
}
