"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { SITE_NAV } from "@/lib/nav";
import {
  SITE_EMAIL,
  SITE_GITHUB_URL,
  SITE_LINKEDIN_URL,
} from "@/lib/site";

/**
 * Search keywords for the NAVIGATE group, keyed by homepage anchor.
 *
 * The palette used to resolve anchors through a `navTarget()` helper backed by
 * `navHref()`, which existed to fall back to a live route while a section was
 * still unbuilt. All five sections now exist, so that indirection is gone and the
 * NAVIGATE group is built directly from `SITE_NAV`. These keywords remain local
 * because matching terms are a palette concern, not a navigation one.
 */
const NAV_KEYWORDS: Record<string, string> = {
  "/#projects": "case studies builds",
  "/#work": "employment experience job role cv",
  "/#stack": "technologies tools skills tech stack",
  "/#contact": "email hire reach message connect",
};

export type PaletteProject = {
  title: string;
  description: string;
  slug: string;
  year: string;
  status: string | null;
};

export type PaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: PaletteProject[];
  /** Cycles the theme. Owned by the header so both entry points stay in sync. */
  onToggleTheme: () => void;
  themeLabel: string;
};

type Kind = "page" | "project" | "post" | "action";

type CommandItem = {
  key: string;
  kind: Kind;
  label: string;
  hint: string;
  keywords: string;
  href?: string;
  external?: string;
  action?: "copy-email" | "toggle-theme";
};

/** Enter-key label, driven by the kind of the selected item. */
const ACTION_LABEL: Record<Kind, string> = {
  page: "Go to page",
  project: "Open project",
  post: "Open post",
  action: "Run action",
};

function isEditableTarget(node: EventTarget | null): boolean {
  const el = node as HTMLElement | null;
  if (!el || typeof el.tagName !== "string") return false;
  const tag = el.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  return el.isContentEditable === true;
}

/**
 * Deliberately simple matching — no fuzzy-search dependency. At the current
 * data volume (two projects, five nav entries, three index pages, four actions)
 * plain substring plus an acronym pass finds everything reliably.
 *
 * Returns a relevance score, or -1 for no match.
 */
function score(item: CommandItem, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 0;

  const label = item.label.toLowerCase();
  if (label.startsWith(q)) return 100;
  if (label.includes(q)) return 80;

  const initials = label
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join("");
  if (initials.startsWith(q)) return 60;

  if (item.keywords.toLowerCase().includes(q)) return 40;
  if (item.hint.toLowerCase().includes(q)) return 30;
  return -1;
}

/** The four corner marks of the technical-drawing treatment. */
function CornerMarks() {
  const base =
    "pointer-events-none absolute size-2 border-text-primary/45";
  return (
    <div aria-hidden="true">
      <span className={`${base} -left-px -top-px border-l border-t`} />
      <span className={`${base} -right-px -top-px border-r border-t`} />
      <span className={`${base} -bottom-px -left-px border-b border-l`} />
      <span className={`${base} -bottom-px -right-px border-b border-r`} />
    </div>
  );
}

export default function CommandBar({
  open,
  onOpenChange,
  projects,
  onToggleTheme,
  themeLabel,
}: PaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const listId = useId();
  const headingId = (group: string) => `${listId}-${group.toLowerCase()}`;
  const optionId = (key: string) => `${listId}-opt-${key}`;

  // ---------------------------------------------------------------- items
  const groups = useMemo<{ group: string; items: CommandItem[] }[]>(() => {
    /* NAVIGATE — built from SITE_NAV, so the palette and the header navigation
       cannot drift apart in order, label, or destination. Only the search
       keywords are local, since they are a palette concern.

       There is no About entry: the Hero performs the introduction and there is
       no #about section. There is deliberately no Writing entry and no #writing
       anchor either: this portfolio has no blog section, and none is planned. */
    const navigate: CommandItem[] = SITE_NAV.map((item) => ({
      key: `nav-${item.href.split("#")[1]}`,
      kind: "page",
      label: item.text,
      hint: item.href,
      keywords: NAV_KEYWORDS[item.href] ?? "",
      href: item.href,
    }));

    /* There is deliberately no PAGES group.
       Both index routes that used to live here are gone:
         - "All Projects"  every visible project already appears in the PROJECTS
           group below, and /projects would only repeat the homepage.
         - "Work History"  the homepage #work section IS the employment record.
           It carries company, role, dates, summary, responsibilities, shipped work
           and technologies inline, so /work adds nothing today.
       A group is only added back when an index route has something the homepage
       genuinely does not show. /projects and /work both stay reachable by direct
       URL in the meantime. */

    const projectItems: CommandItem[] = projects.map((p) => ({
      key: `project-${p.slug}`,
      kind: "project",
      label: p.title,
      hint: p.year,
      keywords: [p.description, p.status ?? ""].join(" "),
      href: `/projects/${p.slug}`,
    }));

    const actions: CommandItem[] = [
      { key: "act-copy-email", kind: "action", label: "Copy email", hint: "C", keywords: "clipboard contact address", action: "copy-email" },
      { key: "act-github", kind: "action", label: "Open GitHub", hint: "G", keywords: "repository source code profile", external: SITE_GITHUB_URL },
      { key: "act-linkedin", kind: "action", label: "Open LinkedIn", hint: "L", keywords: "profile professional network", external: SITE_LINKEDIN_URL },
      { key: "act-theme", kind: "action", label: "Toggle theme", hint: "D", keywords: `dark light system appearance ${themeLabel}`, action: "toggle-theme" },
    ];

    return [
      { group: "Navigate", items: navigate },
      { group: "Projects", items: projectItems },
      { group: "Actions", items: actions },
    ];
  }, [projects, themeLabel]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return groups.map((g) => ({ ...g, items: g.items }));
    return groups
      .map((g) => ({
        ...g,
        items: g.items
          .map((item) => ({ item, s: score(item, q) }))
          .filter((r) => r.s >= 0)
          .sort((a, b) => b.s - a.s)
          .map((r) => r.item),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query]);

  const flatResults = useMemo(() => results.flatMap((g) => g.items), [results]);

  // Keep the keyboard index inside the current result set.
  useEffect(() => {
    setIndex((prev) => (prev >= flatResults.length ? 0 : prev));
  }, [flatResults.length]);

  // Announce result counts politely.
  useEffect(() => {
    if (!open) return;
    const n = flatResults.length;
    setStatus(
      n === 0
        ? "No results"
        : `${n} result${n === 1 ? "" : "s"} available`
    );
  }, [open, flatResults.length, query]);

  // ------------------------------------------------------------ open/close
  const close = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  // Focus the input on open; restore focus to whatever had it before.
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setIndex(0);
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (open) return;
    const el = restoreFocusRef.current;
    restoreFocusRef.current = null;
    if (el && typeof el.focus === "function") el.focus();
  }, [open]);

  // Global shortcut: Ctrl/⌘K, or "/" when not typing in a field.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
        return;
      }
      if (
        e.key === "/" &&
        !open &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isEditableTarget(e.target)
      ) {
        e.preventDefault();
        onOpenChange(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  // Scroll lock while the sheet is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Keep the active option scrolled into view.
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-index="${index}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [index, open]);

  // ------------------------------------------------------------- activation
  const activate = useCallback(
    (item: CommandItem) => {
      if (item.action === "copy-email") {
        void navigator.clipboard?.writeText(SITE_EMAIL).catch(() => {});
        close();
        return;
      }
      if (item.action === "toggle-theme") {
        onToggleTheme();
        close();
        return;
      }
      if (item.external) {
        window.open(item.external, "_blank", "noopener,noreferrer");
        close();
        return;
      }
      if (item.href) {
        close();
        router.push(item.href as Route);
      }
    },
    [close, onToggleTheme, router]
  );

  // ---------------------------------------------------------------- keyboard
  const onListKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setIndex((i) => (flatResults.length ? (i + 1) % flatResults.length : 0));
        break;
      case "ArrowUp":
        e.preventDefault();
        setIndex((i) =>
          flatResults.length ? (i - 1 + flatResults.length) % flatResults.length : 0
        );
        break;
      case "Home":
        e.preventDefault();
        setIndex(0);
        break;
      case "End":
        e.preventDefault();
        setIndex(Math.max(0, flatResults.length - 1));
        break;
      case "Enter": {
        e.preventDefault();
        const item = flatResults[index];
        if (item) activate(item);
        break;
      }
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        trapTab(e);
        break;
    }
  };

  // Real focus trap: wrap between the first and last focusable in the panel.
  function trapTab(e: ReactKeyboardEvent<HTMLElement>) {
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && (active === first || !panel.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  if (typeof document === "undefined") return null;
  if (!open) return null;

  const activeItem = flatResults[index];
  const activeLabel = activeItem ? ACTION_LABEL[activeItem.kind] : "Select";

  const panel = (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="absolute inset-0 bg-black/25 dark:bg-black/50" aria-hidden="true" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-xl border border-border-subtle bg-surface shadow-[0_8px_30px_-8px_rgba(0,0,0,0.18)] sm:max-w-xl sm:rounded-xl"
      >
        <CornerMarks />

        {/* input row */}
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
          <SearchGlyph />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              activeItem ? optionId(activeItem.key) : undefined
            }
            aria-label="Search commands and projects"
            placeholder="Search commands, projects…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={onListKeyDown}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
          <kbd className="hidden shrink-0 items-center gap-1 rounded border border-border-subtle bg-surface-inset px-1.5 py-0.5 font-mono text-[10px] text-text-muted sm:inline-flex">
            <span className="[.os-macos_&]:hidden">Ctrl</span>
            <span className="hidden [.os-macos_&]:inline">&#8984;</span>
            <span>K</span>
          </kbd>
          <button
            type="button"
            onClick={close}
            aria-label="Close command palette"
            className="-mr-1 flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors duration-(--duration-quick) ease-standard hover:bg-surface-inset hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent sm:hidden"
          >
            <CloseGlyph />
          </button>
        </div>

        {/* results
            The empty-state message sits OUTSIDE the listbox: a listbox may only
            contain options and groups. The listbox itself is always rendered so
            that `aria-controls` on the input always resolves to a real element,
            including when there are no matches. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-text-muted">
              No results for &ldquo;{query.trim()}&rdquo;
            </p>
          ) : null}

          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label="Commands"
            className="p-2"
          >
            {results.map((group) => (
              <div
                key={group.group}
                role="group"
                aria-labelledby={headingId(group.group)}
                className="mb-1 last:mb-0"
              >
                <p
                  id={headingId(group.group)}
                  className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-text-muted"
                >
                  {group.group}
                </p>
                {group.items.map((item) => {
                  const flatIndex = flatResults.indexOf(item);
                  const isActive = flatIndex === index;
                  return (
                    <div
                      key={item.key}
                      id={optionId(item.key)}
                      role="option"
                      aria-selected={isActive}
                      data-index={flatIndex}
                      onMouseMove={() => setIndex(flatIndex)}
                      onClick={() => activate(item)}
                      className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors duration-(--duration-quick) ease-standard ${
                        isActive
                          ? "bg-surface-inset text-text-primary"
                          : "text-text-secondary"
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.hint ? (
                        <span className="shrink-0 font-mono text-[11px] text-text-muted">
                          {item.hint}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* context-aware footer */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border-subtle px-4 py-2.5 font-mono text-[11px] text-text-muted">
          <span className="hidden sm:inline">&uarr;&darr; Navigate</span>
          <span className="sm:hidden">&uarr;&darr;</span>
          <span>&crarr; {activeLabel}</span>
          <span className="ml-auto hidden sm:inline">Esc Close</span>
        </div>

        <p aria-live="polite" className="sr-only">
          {status}
        </p>

        <div
          className="pb-[env(safe-area-inset-bottom,0px)] sm:hidden"
          aria-hidden="true"
        />
      </div>
    </div>
  );

  // No portal is used. `Navigation` renders this as a SIBLING of <header>, so
  // the panel is a direct child of <body> and `position: fixed` resolves against
  // the viewport. A portal would be unnecessary here — and would be wrong to add,
  // because it would put the panel inside the header, whose `backdrop-blur`
  // creates a containing block for fixed-position descendants.
  return panel;
}

function SearchGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0 text-text-muted"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function CloseGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="size-5"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
