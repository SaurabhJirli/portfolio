# AGENTS.md

Personal portfolio site. Next.js 15 (App Router) + React 19 + Tailwind 4 + GSAP. Static export-ish:
every page is prerendered except `/rss.xml`. No tests, no CI, no formatter, no pre-commit.

## Commands

| Command | Notes |
| --- | --- |
| `npm run dev` | dev server on :3000 |
| `npm run build` | **the real gate.** Also typechecks. ~30s to compile, 39 static pages. |
| `npx tsc --noEmit` | fast typecheck, currently clean. Use for quick verification. |
| `npm run start` | serve the production build |

- **`npm run lint` is broken.** There is no `eslint` dependency and no ESLint config, so `next lint`
  prints a deprecation warning and drops into an interactive setup prompt, then exits 1. Do not use
  it as a verification gate; don't "fix" it unless asked.
- `npx tsc --noEmit` writes `tsconfig.tsbuildinfo` (`incremental: true`), which is untracked **and not
  gitignored** — it shows up in `git status`. Don't commit it.

### Environment quirk

A second `package-lock.json` lives at `C:\Users\Saurabh Jirli\package-lock.json` (home dir), so Next
infers the wrong workspace root and warns on every `next` command. Harmless. Silence with
`outputFileTracingRoot` in `next.config.mjs`.

## Content pipeline (the real architecture)

- All content is Markdown + gray-matter in `src/content/{posts,projects,store,work}/`.
- **The filename is the URL slug.** Files are named `1.md`, `2.md`, … so URLs are `/blog/posts/1`,
  `/projects/2`, `/store/1` — not kebab-cased titles. Keep the numeric naming.
- `src/lib/content.ts` is the only loader. `getCollection()` does a bare `fs.readdir` with no
  try/catch, so a **missing collection directory throws at build time**.
- **Frontmatter is not validated.** `matter(raw).data` is blindly cast to `T`. A typo'd or renamed
  key silently renders `undefined` — no type or runtime error. Field names must match `.pages.yml`
  (the Pages CMS schema) because the CMS writes these same files.
- `src/content/config.ts.bak` is the only written record of the intended frontmatter shapes, but it is
  a **dead Astro leftover** that imports `astro:content`. It has drifted from reality (it has an
  `authors` collection that does not exist, and no `hidden`). Treat `.pages.yml` as authoritative.
- `filterVisible()` drops entries with `hidden: true` (e.g. `src/content/projects/3.md`).
  `sortByDateDesc()` sorts on `data.pubDate`; missing `pubDate` → 0.
- **Frontmatter types are declared locally in each consuming component** (`ProjectData` in
  `components/projects/ProjectRow.tsx`, `WorkFrontmatter` in `lib/work.ts`, `ProjectFrontmatter`
  in `layouts/ProjectsLayout.tsx`) and passed as the `ContentEntry<T>` generic, which is why
  cards/layouts can read `data.x` without casts. If you add a field, update the type in the
  component that consumes it, and add the matching entry to `.pages.yml` (the Pages CMS writes
  these same files, so a field missing from the schema is a field the CMS cannot edit).
- `.pages.yml` media `input`/`output` is `src/images`, but every image reference in code and
  frontmatter is `/images/...`, served from **`public/images/`**. An image added through the CMS lands
  in `src/images` and will not be served. Put assets in `public/images/`.
- `<img>` is used everywhere, not `next/image`.

## Routes

- Detail pages use a `[...slug]` catch-all with Next 15 async params:
  `params: Promise<{ slug: string[] }>`, `await params`, then `slugParts.join("/")`, plus
  `generateStaticParams()` returning `{ slug: [entry.slug] }`. Copy this shape for new collections.
- `src/app/sitemap.ts` holds a hardcoded `staticRoutes` array — add new static pages there by hand.
- **Cleanup candidates** (routes that currently add nothing over the homepage and are not
  promoted from the nav, the homepage, or the command palette): the `/work` index, the
  `/projects` index, `/blog` + `/blog/posts/*` + `/blog/tags/*`, `/store` + `/store/*`,
  `/studio`, `/now`, `/forms/*`, and `src/content/posts`. They stay reachable by direct URL
  until the cleanup phase removes them. Do not promote one of these from anywhere.
- Files that only exist to serve a cleanup-candidate route, and can be deleted in the same
  pass that removes that route: `components/global/ContactCta.tsx` (used only by
  `/studio`), `components/landing/ProjectsPreview.tsx`, `components/landing/Statement.tsx`
  (a word-scrub statement that is currently rendered nowhere), and
  `components/landing/ExperienceSection.tsx`.
- `https://saurabhjirli.dev` is hardcoded in three places: `src/app/layout.tsx` (`metadata`),
  `src/app/sitemap.ts`, `src/app/rss.xml/route.ts`.

## Terminology (permanent)

These two words are **not** interchangeable anywhere in this project:

| Word | Means | Owns |
| --- | --- | --- |
| **Work** | professional employment / experience | `landing/WorkSection` (`#work`), `components/work/*`, `layouts/WorkLayout.tsx`, the `work` collection |
| **Projects** | engineering projects / case studies | `landing/ProjectsSection` (`#projects`), `components/projects/*`, `layouts/ProjectsLayout.tsx`, the `projects` collection |

`#work` must never point at project work, and `#projects` must never point at
employment. This is asserted in the header comment of `lib/nav.ts` and `lib/work.ts`.

## Work section anatomy

```
src/lib/work.ts                     WorkFrontmatter type, period formatters, toWorkCompany()
src/components/work/CompanyGroup.tsx one employer + the career spine (server)
src/components/work/RoleRow.tsx      one role + collapsible detail ("use client")
src/components/work/TechGroups.tsx   grouped keycaps
src/components/work/WorkCard.tsx     card on the /work index
```

- **The homepage `#work` section is the canonical experience.** Company, location,
  role, dates, summary, responsibilities, shipped work and technologies are all
  inline, so the role is fully understandable without leaving the homepage. There
  is no `/work/[...slug]` route: it was built in Phase 4 and removed once it was
  clear it only restated the section. Content living in Markdown does not imply a
  public detail route.
- **An index route earns its place only when it holds something the homepage does
  not show.** That rule governs both `/work` and `/projects`. Neither is promoted
  from the nav, the homepage, or the command palette right now; both stay
  reachable by direct URL.
- An index becomes useful once the homepage intentionally shows a *subset* — e.g.
  enough companies or roles that listing all of them inline would be wrong.

- **Employment facts live only in `src/content/work/*.md` frontmatter.** No component
  hardcodes a company, role, location, or date. `toWorkCompany()` normalises the entry and
  tolerates every field being absent.
- `CompanyGroup` takes `roles: WorkRole[]`, not a single role, and draws the spine with
  `row-span-full` (`grid-row: 1 / -1`) so it spans any number of roles. One company + one
  role today; more needs content, not new markup.
- The spine is **never** conditionally hidden on role count. The reference hides it when
  `positions.length <= 1`; that is deliberately not copied, because this portfolio has
  exactly one role and the structure must be visible there.
- The role disclosure is a real `<button>` with `aria-expanded` / `aria-controls`, a
  dependency-free `grid-template-rows: 0fr → 1fr` transition, and `inert` while collapsed so
  a zero-height panel cannot hold focusable content. `RoleRow` is the only new client
  component in this section — no GSAP, and the reveal is the shared `RevealWrapper`.
- The role disclosure is the **entire** detail experience. There is no "Full record" or
  similar CTA, because there is no page behind it. The panel's lists are bulleted and
  spaced, never `divide-y` — the section already carries the company grouping, spine,
  role hierarchy and disclosure boundary, and a rule per sentence reads as a ledger.

## Section spacing

Neighbouring section paddings stack, so the gap between two sections is the **sum** of the
preceding section's bottom padding and the following section's top padding. They must be
reasoned about as one number, not chosen independently.

**Final homepage rhythm.** Every content boundary is deliberately identical — 64+32 at
base, 80+32 from `md`. Do not let a section reintroduce `py-32`, which silently doubles a
boundary to 256px.

| Boundary | Bottom | Top | Combined |
| --- | --- | --- | --- |
| Hero → Projects | 32 | 40 | **72px** (tighter: the hero is a display moment) |
| Projects → Work | 64 / 80 | 32 | **~96 / ~112px** |
| Work → Tech Stack | 64 / 80 | 32 | **~96 / ~112px** |
| Tech Stack → Connect | 64 / 80 | 32 | **~96 / ~112px** |
| Connect → Footer | 64 / 80 | 96 (`footer mt-24`) | **~160 / ~176px** |

So every section after Projects is `pt-8 pb-16 md:pb-20`, and Projects is `pt-10 pb-16
md:pb-20`. Never fix a boundary with a negative margin, a transform, absolute positioning,
or an overlap. **Only the Hero may carry a viewport-based minimum height** (`md:min-h-[60svh]`);
`min-h-[calc(100svh-80px)]`, `min-h-screen` and friends are banned in content sections,
because a full-viewport section is what produced the original ~240px dead zones.

## Positioning and voice (authoritative)

The owner has **roughly 2 years of professional software-development experience**. The portfolio must not
imply senior, staff, or expert-level standing. Banned as self-description: *expert, specialist,
architect, highly scalable, enterprise-grade, distributed-systems, senior, seasoned, deep
expertise, mastery, proficiency, leading, cutting-edge*. They may appear only as factual
project terminology inside content.

Prefer concrete verbs — *built, implemented, used, worked with, learning, contributed to,
helped, working on* — over abstract claims. The target tone is **capable, hands-on, grounded,
still growing**. It must not become self-deprecating either.

Two rules that follow from this and are enforced in the copy:

- **The Hero leads with the work, not with the lack of it.** It states *2 years of experience* and
  the surfaces the work touches. It must not say "early in my career" or "I'm still learning" —
  an earlier version did, and it made the whole page open on the weakest claim available for
  someone with two years of shipped production work. "Still growing" stays *implicit*. Do not
  reinstate a learning statement in the Hero, and do not move one into another section: repeating
  it turns an honest line into a running disclaimer. If a future phase wants the framing back, it
  has to be earned, not re-added.
- **No skill levels anywhere.** No percentages, no progress bars, no
  advanced/intermediate/beginner labels, and no "Tools I'm an expert in". A proficiency bar
  cannot be honestly self-assessed and reads as a boast.

The Stack section means **"technologies I've worked with"** — which is why the data in
`lib/stack.ts` is a deliberately short, audited list rather than everything the repository
mentions. Adding an item means finding the evidence, and recording it in the item's `source`.

## Homepage sections

`src/app/page.tsx` renders five sections in a fixed, approved order, and `SITE_NAV` in
`lib/nav.ts` mirrors it. All four nav entries are real homepage anchors; there is no fallback
mechanism left, so a new entry must point at a section that actually exists.

| # | Section | Component | Owns |
| --- | --- | --- | --- |
| 1 | Hero | `landing/Hero` + `HeroEntrance` + `BlurShimmerText` | identity, metadata, and the scope of the work |
| 2 | Projects | `landing/ProjectsSection` + `projects/ProjectRow` | things I've built |
| 3 | Work | `landing/WorkSection` + `work/CompanyGroup` | what I've done professionally |
| 4 | Tech Stack | `landing/StackSection` + `lib/stack.ts` | tools I've worked with |
| 5 | Connect with me | `landing/ContactSection` | how to reach me |
| — | Footer | `global/Footer` | time, copyright, authorship, source link |

**There is no About section.** The Hero is the introduction, and the standalone About section
was removed because it restated the Hero's and Work's claims a third time. Do not reintroduce
one and do not add an `/#about` nav entry. The `/now` route may reuse the same material but is
a direct legacy URL only — never promote it.

**Each section owns one job; content must not cross over.** When a sentence appears in two
places, decide which section owns it and cut the other — unless the second occurrence is
factual content from Markdown (a project description, a role title, a location), which is left
intact. It is expected and acceptable that "backend services", "APIs", "Pune" and "Software
Development Engineer" appear in the Hero *and* in factual Work/Project content. It is not
acceptable that the Hero's introduction prose is paraphrased again in a later section.

- **Section headings are one restrained mono noun** — `WORK`, `TECH STACK`, `CONNECT WITH ME` —
  styled `h2`. No "Selected work", "The working set", "About me", or "Let's work together".
- **Connect and Stack borrow the reference's keycap idea** (`rounded-md`, `bg-surface-inset`,
  hairline border, `font-mono text-xs`, sub-pixel `inset 0 0.7px` top highlight that is far
  weaker in dark mode). Both are static, so they carry no hover state, no `tabIndex`, and no
  44px target — padding sets their size. Do not make a non-interactive chip look clickable.
- **No technology list may hide its names.** The old Stack ran two infinite `animate-marquee`
  tracks inside `role="img"` with `aria-hidden` names revealed only on hover. Never reintroduce
  an animated or `aria-hidden` list: names must be selectable, searchable, announced text, and
  no animation may run forever. Technology icons are always `alt="" aria-hidden`, so the name
  comes from the text — and an icon is used only if an SVG already exists in
  `public/images/stacklogos/`; never add an icon dependency, and prefer text-only when no
  asset exists. The one hand-authored exception is `react.svg`, which has no upstream asset in the
  repo and whose stock mark is too thin to survive a 14px chip — it was redrawn in the 128-unit
  viewBox the other assets use. Do not "fix" that entry back to `icon: null`. `git` is still
  text-only for the same honest reason: there is no asset for it either.
- **The Footer is utility only.** No biography, no email, no social links, no duplicate
  `SITE_NAV` — the header and Connect own those. It carries local time, copyright, a "Built by"
  line, and a source link. No visitor counter, no contribution graph, no vanity metrics.
- `SITE_GITHUB_URL` is the account URL. No dedicated portfolio repository URL exists in this
  repo yet, so the footer's source link points at the account; update it if one is published.

## Design system

- **Tailwind 4 CSS-first: there is no `tailwind.config.*`.** All tokens live in
  `src/styles/global.css` under `@theme` — `--font-*`, `--color-base-*`, `--color-accent-*`, semantic
  `--color-canvas / -surface / -surface-elevated / -surface-inset / -border-subtle / -border-strong /
  -text-primary / -text-secondary / -text-muted`, `--shadow-*`, marquee keyframes.
- **Dark mode re-declares those same vars** in the `:is(.dark, .dark *)` block via the custom variant
  `@custom-variant dark (&:where(.dark, .dark *))`. Adding a color means editing **both** places.
- Prefer semantic tokens (`bg-canvas`, `bg-surface-inset`, `text-text-muted`, `border-border-subtle`)
  over the raw `base-*` / `accent-*` palette.
- Primitives live in `src/components/fundations/` — **the directory is misspelled**, keep it.
  - `Wrapper` variants: `standard` (max-w-5xl), `wide` (max-w-6xl), `prose` (max-w-3xl + typography
    plugin classes).
  - `Text` uses a `variant` scale (`display6XL` … `textXS`), not Tailwind text-size classes.
  - `Button` uses `variant` (`default|accent|muted|none`) + `size` (`xxs|xs|sm|base|md|lg|xl`) and
    `isLink` + `href` to render a `next/link` instead of a `<button>`.
- `next.config.mjs` sets `experimental.typedRoutes: true`, so `next/link` `href` must be a `Route`.
  Dynamic strings need an explicit `as Route` cast (see `Navigation.tsx`, `SearchClient.tsx`,
  `src/layouts/*`).
- `/system/*` (`overview`, `colors`, `buttons`, `link`, `typography`) is a **live style guide**. Update
  it when tokens or primitives change.

## Motion

- GSAP + ScrollTrigger only (framer-motion was removed in `d3722d4`).
- Reusable hooks: `src/lib/useScrollReveal.ts` (staggered entrance for `data-reveal` descendants) and
  `src/lib/useTextScrub.ts` (word-level opacity scrub). Both are `"use client"`, both wrap work in
  `gsap.context(fn, container)` with `ctx.revert()` cleanup, and both early-out on
  `prefers-reduced-motion`. Follow that pattern for new animation.
- **`[data-reveal] { opacity: 0 }` in `global.css` is a footgun.** Any `data-reveal` element not
  covered by a `RevealWrapper` / ScrollTrigger stays invisible forever. `Hero.tsx` uses its own
  `data-hero-reveal` attribute with a manual `gsap` pass instead.
- `Hero.tsx` is a **server** component; only `HeroEntrance.tsx` and `BlurShimmerText.tsx` are
  `"use client"`. `HeroEntrance` holds the hero's one-shot entrance timeline, with no ScrollTrigger
  — the hero never scrolls. `BlurShimmerText` is the rotating role line in the eyebrow: React state
  owns *which* phrase shows, two `@keyframes` in `global.css` own *how* it arrives, and the three
  approved phrases live in `ROLE_PHRASES` in that component. Keep it that way — do not pull in
  Motion/Framer Motion, do not add GSAP to it (a per-character tween is more code and more bundle
  for the same pixels), and do not hide the first phrase waiting for JavaScript: it is what the
  server renders, what `prefers-reduced-motion` visitors get, and what the no-JS fallback is.
- styled-jsx (`<style jsx>`) is no longer used anywhere in the project. Do not reintroduce it; put
  any keyframes in `src/styles/global.css` instead.
- `layout.tsx` injects a blocking inline script that applies the persisted `localStorage.theme` /
  `prefers-color-scheme` before paint, and toggles the `dark` class on `<html>`. `ThemeToggle` mutates
  that same class + key. Keep them in sync if you touch them.

## Dead and misleading files — do not be misled

- **`src/app/head.tsx` is not a special file in the App Router.** Nothing imports it, so the Google
  Fonts links (Geist, Geist Mono, Instrument Serif), the favicon/manifest/apple-touch-icon tags
  **never render**. Metadata belongs in `export const metadata` in `src/app/layout.tsx`. Note
  `public/` contains only `images/` — the icon files `head.tsx` points at don't exist either. So
  `--font-sans: "Geist"` currently falls back to system sans/serif/mono.
- `project-structure.txt` and `installed-skills.txt` are UTF-16 dumps of a **different machine's
  checkout** (`C:\Users\Saurabh Jirli\logan\portfolio-main`). Their paths and route lists do not match
  this repo. Ignore them.
- `.reference/ratneshc/` is a checkout of `github.com/ratneshchipre/ratneshc.com`, git-excluded via
  `.git/info/exclude`. Design reference only — not part of the app; don't lint, typecheck, or copy
  from it blindly.
- Unused components: `src/components/landing/BlogPreview.tsx`,
  `src/components/projects/ProjectCard1.tsx`, `src/components/fundations/icons/MobilePhone.tsx`.

## Conventions

- `@/*` maps to `src/*`.
- Anything with state, effects, or GSAP starts with `"use client"`. Server components call
  `getCollection()` directly and pass entries down.
- Class composition goes through `clsx`.
- Skills for design work are vendored in `.agents/skills/` (pinned in `skills-lock.json`).
