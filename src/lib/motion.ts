"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Single registration point for the GSAP ScrollTrigger plugin.
 *
 * Previously `useScrollReveal` and `useTextScrub` each called
 * `gsap.registerPlugin(ScrollTrigger)` at module scope. Both still do their own
 * work, but registration now happens exactly once, here.
 */
gsap.registerPlugin(ScrollTrigger);

export { ScrollTrigger };

let refreshScheduled = false;

/** True when the user has asked the OS to reduce motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Recalculate ScrollTrigger start/end positions once the document has loaded.
 *
 * Fonts are self-hosted by `next/font` and swap in after first paint, which
 * changes text metrics. Every start/end measured during hydration is therefore
 * stale by the time the page settles, which is what makes anchor navigation
 * such as `/#work` land in the wrong place.
 *
 * Notes:
 * - Guarded by a module-level flag so N reveal components mounting in the same
 *   commit stack only one refresh.
 * - The guard is released in a microtask after the refresh has run, not
 *   synchronously. Releasing it synchronously would let every component in a
 *   later client-side-navigation burst fire its own refresh; never releasing it
 *   would make the flag latch for the whole SPA session, so no route after the
 *   first would ever be refreshed again. A microtask collapses same-commit
 *   bursts (React runs all of a commit's effects before microtasks drain) while
 *   still being free by the time the next navigation happens.
 * - Registered with `{ once: true }` so the listener detaches itself. A
 *   one-shot `load` listener needs no cleanup on unmount.
 * - `passive: true` because the callback never calls `preventDefault`.
 * - If the document has already finished loading (client-side navigation to an
 *   already-hydrated document), refresh immediately instead.
 *
 * This is deliberately a one-shot call rather than a resize/scroll listener, so
 * it cannot feed back into itself and cause a refresh loop. ScrollTrigger
 * performs its own resize handling internally.
 */
export function scheduleTriggerRefresh(): void {
  if (refreshScheduled) return;
  refreshScheduled = true;

  const run = () => {
    ScrollTrigger.refresh();
    // Release the guard once the current burst of mounts has settled, so a
    // later navigation can schedule its own refresh. `refresh()` only
    // recalculates positions and fires trigger callbacks — it never causes a
    // React remount — so this cannot re-enter itself.
    queueMicrotask(() => {
      refreshScheduled = false;
    });
  };

  if (document.readyState === "complete") {
    run();
    return;
  }

  window.addEventListener("load", run, { once: true, passive: true });
}
