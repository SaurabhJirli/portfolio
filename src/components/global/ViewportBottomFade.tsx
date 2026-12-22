/**
 * Bottom-of-viewport fade.
 *
 * ---------------------------------------------------------------------------
 * What the reference actually does
 * ---------------------------------------------------------------------------
 * `.reference/ratneshc/src/app/(app)/layout.tsx`, lines 20-26. It is two
 * sibling divs in a `fixed` band pinned to the bottom of the viewport, mounted as
 * a SIBLING of `<main>` and `<SiteFooter>` — never inside the footer:
 *
 *   <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50" aria-hidden>
 *     <div className="h-(--fade-bottom-height)
 *                      bg-linear-to-b from-transparent to-background
 *                      mask-linear-[to_top,var(--background)_25%,transparent]
 *                      backdrop-blur-[3px]" />
 *     <div className="bg-background pb-[env(safe-area-inset-bottom,0)]" />
 *   </div>
 *
 * with `--fade-bottom-height: --spacing(26)` in its globals.css — that is
 * 26 x 0.25rem = **104px**.
 *
 * Decoded, three mechanisms stack:
 *
 *   1. `bg-linear-to-b from-transparent to-background` — a vertical colour
 *      gradient, fully transparent at the top of the band, fully page-coloured
 *      at the bottom.
 *   2. `mask-linear-[to_top,var(--background)_25%,transparent]` — a second
 *      gradient used as a MASK. Only its alpha matters, so `to_top` with an
 *      opaque first stop at 25% means: opaque across the bottom quarter of the
 *      band, ramping to fully transparent at the top. It squares off the lower
 *      end so the wash is solid there, while the colour gradient does the long
 *      soft ramp. The two gradients are aligned, which is why there is no seam at
 *      the top of the band.
 *   3. `backdrop-blur-[3px]` across the whole band. This is the part that reads
 *      as "content going soft near the edge" — the blur is the effect; the
 *      gradient is what keeps it from looking like a hard frosted pane.
 *
 * The second child is a zero-height strip carrying only iOS safe-area padding,
 * so the home-indicator area is filled with the page colour instead of showing
 * blurred content underneath it. Zero height on a desktop browser.
 *
 * ---------------------------------------------------------------------------
 * Why it is `fixed`, and what that means for the Footer
 * ---------------------------------------------------------------------------
 * Because the band is viewport-fixed, it stays at the bottom edge at all times
 * while the document scrolls beneath it. The Footer is a normal in-flow element,
 * so it travels up through the band and is fully crisp and centred long before
 * it is read. Only in the final frames does it pass under the wash, which is the
 * intended "there is more below" cue rather than an obstruction.
 *
 * That is also why this is a sibling of the Footer in `app/layout.tsx` and not a
 * child of it: the effect belongs to the page presentation, and mounting it here
 * means `Footer.tsx` is not touched at all.
 *
 * ---------------------------------------------------------------------------
 * Adaptations for this project
 * ---------------------------------------------------------------------------
 * - `to-canvas` instead of `to-background`. This design system has no
 *   `--background`; the page background is `--color-canvas`, and because that
 *   token is re-declared for dark mode, the fade follows the theme for free with
 *   no `dark:` variant anywhere. The `#contact` section sits on
 *   `--color-surface-inset`, three percent off canvas, which is far below the
 *   threshold of being visible through a 3px blur.
 * - The mask is written as an explicit arbitrary value rather than relying on a
 *   `mask-linear-*` utility: `linear-gradient(to top, #000 25%, transparent)`.
 *   In a mask only alpha counts, so `#000` is the opaque stop. Reading the
 *   reference's `to_top` + `25%` order is the whole point — `to_top` puts 0% at
 *   the BOTTOM, which is what makes the band solid at the edge and clear above.
 * - Shorter and softer on small screens: 64px and 2px of blur below `sm`,
 *   matching the reference's 104px and 3px from `sm` up. A 104px band on a 375px
 *   viewport would cover over a quarter of the visible area.
 * - `z-30`, not the reference's `z-50`. This header is `sticky top-0 z-50` and
 *   the mobile nav panel is `fixed inset-0 z-40`. At `z-30` the fade sits above
 *   static page content but below both, so it can never bleed over the open
 *   mobile menu.
 * - Server component. No client JavaScript, no measurement, no scroll listener —
 *   it is pure CSS and costs nothing but two composited layers.
 */
export default function ViewportBottomFade() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
      {/* 104px / 3px on `sm` and up — the reference's --spacing(26) and
          backdrop-blur-[3px]. 64px / 2px on a phone. */}
      <div className="h-16 bg-linear-to-b from-transparent to-canvas mask-[linear-gradient(to_top,#000_25%,transparent)] backdrop-blur-[2px] sm:h-26 sm:backdrop-blur-[3px]" />
      {/* Zero-height on desktop; fills the iOS home-indicator area. */}
      <div className="bg-canvas pb-[env(safe-area-inset-bottom,0px)]" />
    </div>
  );
}
