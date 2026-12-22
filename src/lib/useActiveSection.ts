"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which homepage section is currently in view.
 *
 * Uses a single IntersectionObserver rather than a scroll listener, so there is
 * no per-frame work and no layout thrashing on a long page.
 *
 * The `rootMargin` band deliberately biases the "active" zone towards the upper
 * third of the viewport, so a section becomes active as it settles under the
 * header rather than when its last pixel crosses the centre of the screen.
 * When several sections intersect the band at once — which happens around
 * section boundaries — the first in document order wins, giving a stable,
 * predictable result instead of flickering between candidates.
 *
 * Returns `null` on non-homepage routes, or when no section is in the band.
 */
export default function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    const sectionIds = key.split("|").filter(Boolean);
    if (sectionIds.length === 0) return;

    const visible = new Set<string>();
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      setActive(null);
      return;
    }

    const recompute = () => {
      const next = sectionIds.find((id) => visible.has(id)) ?? null;
      setActive((prev) => (prev === next ? prev : next));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) visible.add(id);
          else visible.delete(id);
        }
        recompute();
      },
      {
        // Top inset clears the 64px header; bottom inset keeps the active band
        // in the upper third of the viewport.
        rootMargin: "-72px 0px -66% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) observer.observe(el);

    // The observer only fires on threshold crossings, so a section already in
    // the band when the effect mounts would otherwise never be reported.
    recompute();

    return () => observer.disconnect();
  }, [key]);

  return active;
}
