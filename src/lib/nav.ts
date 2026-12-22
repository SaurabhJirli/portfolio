/**
 * Primary site navigation.
 *
 * Single source of truth for the five top-level destinations, and the homepage's
 * section order. The header, the footer and the command palette all read this
 * array, so the three can never disagree about what exists or what it is called.
 *
 * Every entry is a real homepage anchor. All five sections exist:
 *
 *   /#projects  → landing/ProjectsSection
 *   /#work      → landing/WorkSection
 *   /#stack     → landing/StackSection
 *   /#contact   → landing/ContactSection
 *
 * There is deliberately no About entry. The Hero performs the introduction, and
 * the old standalone About section repeated claims the Hero and Work already
 * made, so it was removed rather than relabelled. Do not re-add an `/#about`
 * entry, and do not point one of these anchors at a section that does not exist.
 *
 * TERMINOLOGY — these two words are not interchangeable anywhere in this
 * project:
 *
 *   Work     = professional employment / experience (Touchcore Systems, the
 *              SDE role, dates, what was shipped there).
 *   Projects = engineering projects / case studies (CoolTrack IoT Platform,
 *              SkillSync AI).
 *
 * The `#work` anchor must never point at project work, and the `#projects`
 * anchor must never point at employment.
 *
 * ---------------------------------------------------------------------------
 * Why there is no more `pendingHref`
 * ---------------------------------------------------------------------------
 * Entries used to carry an interim `pendingHref` pointing at a live route while
 * the section they named did not exist yet, and `navHref()` picked whichever was
 * reachable. The last such entry was Contact -> `/forms/contact`, removed when
 * `#contact` shipped in Phase 5.
 *
 * That mechanism is now gone rather than left dormant. It was not merely
 * redundant: `isNavItemActive()` in `components/global/Navigation.tsx` had to
 * special-case it, because a `pendingHref` value carries no `#` fragment and so
 * compared as `null === null` against the active section, making the item look
 * permanently active. With every anchor real, that special case and the fallback
 * it existed for are both unnecessary. Consumers read `item.href` directly.
 */

export type SiteNavItem = {
  text: string;
  /** Homepage anchor. Always a live destination. */
  href: string;
};

export const SITE_NAV: SiteNavItem[] = [
  { text: "Projects", href: "/#projects" },
  { text: "Work", href: "/#work" },
  { text: "Stack", href: "/#stack" },
  { text: "Contact", href: "/#contact" },
  // There is intentionally no Writing/Blog entry, and no About entry — see above.
];

/**
 * The ids of the homepage sections, in document order. `SITE_NAV` above is the
 * navigation; this is the same list as section ids, for the active-section
 * observer. Both are derived from the same array, so they cannot drift.
 */
export const HOMEPAGE_SECTIONS = SITE_NAV.map((item) => item.href.split("#")[1]);
