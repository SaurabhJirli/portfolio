"use client";

import { useCallback, useEffect, useRef, useState, type TransitionEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import useActiveSection from "@/lib/useActiveSection";
import CommandBar, {
  type PaletteProject,
} from "@/components/global/CommandBar";
import ThemeToggle, {
  type ThemePreference,
} from "@/components/assets/ThemeToggle";
import { SearchIcon } from "./icons/InlineIcons";
import { SITE_NAV, HOMEPAGE_SECTIONS as SITE_NAV_SECTIONS } from "@/lib/nav";

/**
 * Section ids that exist on the homepage today.
 *
 * Derived from `SITE_NAV` rather than restated, so the observer can never fall
 * out of step with the navigation: every nav entry is a homepage anchor, and
 * every one of those sections is watched.
 */
const HOMEPAGE_SECTIONS = SITE_NAV_SECTIONS;

function isEditableTarget(node: EventTarget | null): boolean {
  const el = node as HTMLElement | null;
  if (!el || typeof el.tagName !== "string") return false;
  const tag = el.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  return el.isContentEditable === true;
}

export default function Navigation({
  projects,
}: {
  projects: PaletteProject[];
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [open, setOpen] = useState(false);
  /* Mobile menu lifecycle is two states, not one.
     `menuMounted` = present in the DOM. `menuOpen` = visually open.
     They are separated so the element stays in the DOM while it animates OUT.
     Using the `hidden` attribute instead would apply `display: none` on the
     same tick that the state flips, which cancels the closing transition
     before a single frame is painted. */
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const openFrameRef = useRef<number | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<ThemePreference>("system");

  const activeSection = useActiveSection(isHome ? HOMEPAGE_SECTIONS : []);

  /* ---------------------------------------------------------- scrolled state */
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 10);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ------------------------------------------------------- theme preference */
  useEffect(() => {
    const stored = window.localStorage.getItem("theme");
    setTheme(stored === "dark" || stored === "light" ? stored : "system");
  }, []);

  const applyTheme = useCallback((next: ThemePreference) => {
    setTheme(next);
    const root = document.documentElement;

    if (next === "system") {
      // Removing the key hands authority back to prefers-color-scheme, which is
      // exactly what the pre-paint script in app/layout.tsx checks for.
      window.localStorage.removeItem("theme");
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      root.classList.toggle("dark", prefersDark);
      return;
    }

    window.localStorage.setItem("theme", next);
    root.classList.toggle("dark", next === "dark");
  }, []);

  // While the preference is "system", track the OS setting live.
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) =>
      document.documentElement.classList.toggle("dark", e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const cycleTheme = useCallback(() => {
    applyTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light");
  }, [applyTheme, theme]);

  /* ------------------------------------------------------------- D shortcut */
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== "d") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (open || menuOpen) return;
      if (isEditableTarget(e.target)) return;
      cycleTheme();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cycleTheme, open, menuOpen]);

  /* -------------------------------------------------------- mobile menu lock */
  useEffect(() => {
    // Scroll is locked only while the menu is actually open, so it is released
    // the instant a close begins rather than after the exit animation.
    document.body.classList.toggle("overflow-hidden-no-shift", menuOpen);
    return () => document.body.classList.remove("overflow-hidden-no-shift");
  }, [menuOpen]);

  const prefersReduced = useCallback(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    if (openFrameRef.current !== null) {
      cancelAnimationFrame(openFrameRef.current);
    }
    clearCloseTimer();
    setMenuMounted(true);
    // One frame of separation so the browser paints the element in its closed
    // state first; without it there is no starting value to transition from.
    openFrameRef.current = requestAnimationFrame(() => {
      openFrameRef.current = null;
      setMenuOpen(true);
    });
  }, [clearCloseTimer]);

  const closeMenu = useCallback(() => {
    if (openFrameRef.current !== null) {
      // Cancel a pending open so it cannot fire after the close.
      cancelAnimationFrame(openFrameRef.current);
      openFrameRef.current = null;
    }
    setMenuOpen(false);

    if (prefersReduced()) {
      // No transition will run, so `transitionend` will never arrive.
      setMenuMounted(false);
      return;
    }

    // Safety net only — the normal unmount path is the `transitionend` handler.
    // Without it, a close interrupted by the tab being backgrounded could leave
    // a stale full-screen node in the DOM.
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setMenuMounted((stillOpen) => (stillOpen ? true : false));
    }, 400);
  }, [clearCloseTimer, prefersReduced]);

  useEffect(() => {
    return () => {
      if (openFrameRef.current !== null) cancelAnimationFrame(openFrameRef.current);
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  // Escape closes the overlay, as expected for a full-screen layer.
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeMenu();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, closeMenu]);

  const handleMenuTransitionEnd = useCallback(
    (e: TransitionEvent<HTMLDivElement>) => {
      // Ignore transitions bubbling up from descendants.
      if (e.target !== e.currentTarget) return;
      if (!menuOpen) {
        clearCloseTimer();
        setMenuMounted(false);
      }
    },
    [menuOpen, clearCloseTimer]
  );

  const toggleMenu = useCallback(() => {
    if (menuOpen) closeMenu();
    else openMenu();
  }, [menuOpen, openMenu, closeMenu]);

  const themeLabel =
    theme === "light" ? "light" : theme === "dark" ? "dark" : "system";

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-colors duration-(--duration-base) ease-standard ${
          scrolled
            ? "border-b border-border-subtle bg-canvas/90 backdrop-blur-xl"
            : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-8">
          {/* wordmark */}
          <Link
            href="/"
            className="font-display text-lg tracking-tight text-text-primary transition-opacity duration-(--duration-quick) ease-standard hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent"
          >
            Saurabh Jirli
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            {/* desktop nav */}
            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {SITE_NAV.map((item) => {
                  const href = item.href;
                  const isActive = isNavItemActive({
                    href,
                    pathname,
                    isHome,
                    activeSection,
                  });
                  return (
                    <li key={item.text}>
                      <Link
                        href={href as Route}
                        aria-current={isActive ? "true" : undefined}
                        className={`relative flex h-11 items-center px-3 text-sm transition-colors duration-(--duration-quick) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent ${
                          isActive
                            ? "text-text-primary"
                            : "text-text-secondary hover:text-text-primary"
                        }`}
                      >
                        {item.text}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-3 bottom-2 h-px bg-text-accent transition-opacity duration-(--duration-quick) ease-standard ${
                            isActive ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* command trigger */}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open command palette"
              aria-haspopup="dialog"
              className="hidden h-9 items-center gap-2 rounded-md border border-border-subtle bg-surface-inset px-2.5 text-text-secondary shadow-[inset_0_0.7px_0_0_rgb(255_255_255/0.75)] transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent sm:flex dark:bg-base-900 dark:shadow-[inset_0_0.7px_0_0_rgb(255_255_255/0.12)]"
            >
              <SearchIcon className="size-3.5 shrink-0" />
              <span className="text-[13px]">Search</span>
              <kbd className="rounded border border-border-subtle bg-surface px-1 py-px font-mono text-[10px] text-text-muted">
                <span className="[.os-macos_&]:hidden">Ctrl</span>
                <span className="hidden [.os-macos_&]:inline">&#8984;</span>
                <span> K</span>
              </kbd>
            </button>

            {/* mobile command trigger — 44px target, icon only */}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open command palette"
              aria-haspopup="dialog"
              className="flex size-11 items-center justify-center rounded-md text-text-secondary transition-colors duration-(--duration-quick) ease-standard hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent sm:hidden"
            >
              <SearchIcon className="size-4" />
            </button>

            <ThemeToggle preference={theme} onChange={applyTheme} />

            {/* mobile menu button */}
            <button
              type="button"
              id="menuToggle"
              aria-controls="mobileMenu"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={toggleMenu}
              className="flex size-11 items-center justify-center rounded-md text-text-primary transition-colors duration-(--duration-quick) ease-standard hover:bg-surface-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-accent lg:hidden"
            >
              <MenuGlyph open={menuOpen} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu.
          Rendered only while `menuMounted`, so a fully closed menu is absent
          from the DOM entirely: not focusable, not announced, cannot intercept
          pointer events, cannot block scrolling.
          While it animates out it stays mounted but is inert, aria-hidden and
          pointer-events-none. */}
      {menuMounted && (
        <div
          id="mobileMenu"
          aria-hidden={!menuOpen}
          inert={!menuOpen || undefined}
          onTransitionEnd={handleMenuTransitionEnd}
          className={`fixed inset-0 z-40 bg-canvas transition-opacity duration-(--duration-base) ease-standard lg:hidden ${
            menuOpen
              ? "opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <nav
            aria-label="Mobile"
            className="flex h-full flex-col px-5 pt-4 pb-[env(safe-area-inset-bottom,0px)] sm:px-8"
          >
            <ul className="flex flex-col">
              {SITE_NAV.map((item) => {
                const href = item.href;
                const isActive = isNavItemActive({
                  href,
                  pathname,
                  isHome,
                  activeSection,
                });
                return (
                  <li key={item.text} className="border-b border-border-subtle">
                    <Link
                      href={href as Route}
                      onClick={closeMenu}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex min-h-[3.25rem] items-center gap-3 py-3 text-lg transition-colors duration-(--duration-quick) ease-standard ${
                        isActive
                          ? "text-text-primary"
                          : "text-text-secondary"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-4 w-px bg-text-accent transition-opacity duration-(--duration-quick) ease-standard ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      {item.text}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}

      <CommandBar
        open={open}
        onOpenChange={setOpen}
        projects={projects}
        onToggleTheme={cycleTheme}
        themeLabel={themeLabel}
      />
    </>
  );
}

/** "#stack" from "/#stack" — used to match the active section id. */
function anchorOf(href: string): string | null {
  const i = href.indexOf("#");
  return i === -1 ? null : href.slice(i + 1);
}

/**
 * Decide whether a primary nav item is currently active.
 *
 * There are exactly two legitimate reasons, and they are independent:
 *
 *   1. Section — on the homepage, this item's anchor is the section currently
 *      inside the observer's active band.
 *   2. Route   — we are on a dedicated route for this item. Exact match or a
 *      child path, so `/projects` also lights up on `/projects/1`.
 *
 * An item can only satisfy (1) if its href actually carries a `#` fragment. The
 * guard is kept because it is the invariant that makes (1) well-defined, not
 * because any current entry needs rescuing: every `SITE_NAV` entry is a
 * homepage anchor, so `anchorOf` always returns an id.
 *
 * The guard was load-bearing once. Entries used to carry a `pendingHref` that
 * resolved to a plain route with no fragment, so `anchorOf` returned null and the
 * previous expression `isHome && activeSection === anchorOf(href)` compared null
 * to null, making an item look permanently active. Removing `pendingHref` in
 * Phase 5 removed the failure mode as well as the workaround.
 */
function isNavItemActive({
  href,
  pathname,
  isHome,
  activeSection,
}: {
  href: string;
  pathname: string;
  isHome: boolean;
  activeSection: string | null;
}): boolean {
  const anchor = anchorOf(href);

  if (isHome) {
    // On the homepage only a real section anchor can ever match.
    return anchor !== null && activeSection === anchor;
  }

  // Off the homepage, fall back to route matching. Strip any fragment and any
  // trailing slash so "/projects/" and "/projects" compare equal.
  const route = href.split("#")[0].replace(/\/+$/, "") || "/";
  return pathname === route || pathname.startsWith(`${route}/`);
}

function MenuGlyph({ open }: { open: boolean }) {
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
      <path
        d="M4 8h16"
        className="origin-center transition-transform duration-(--duration-base) ease-standard"
        style={{ transform: open ? "translateY(4px) rotate(45deg)" : undefined }}
      />
      <path
        d="M4 16h16"
        className="origin-center transition-transform duration-(--duration-base) ease-standard"
        style={{ transform: open ? "translateY(-4px) rotate(-45deg)" : undefined }}
      />
    </svg>
  );
}
