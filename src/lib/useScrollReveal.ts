"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import {
  ScrollTrigger,
  prefersReducedMotion,
  scheduleTriggerRefresh,
} from "@/lib/motion";

type ScrollRevealOptions = {
  y?: number;
  delay?: number;
  duration?: number;
  stagger?: number;
  start?: string;
  selector?: string;
};

/**
 * Animates child elements marked with `data-reveal` into view
 * when the container scrolls into the viewport.
 *
 * The hidden starting state is applied HERE, in JavaScript — deliberately not
 * in CSS. `global.css` does not hide `[data-reveal]`, which means:
 *
 *   no JavaScript  -> content stays visible
 *   GSAP failure   -> content stays visible
 *   normal         -> JS hides, then GSAP animates it in
 *
 * Usage:
 *   const ref = useRef<HTMLElement>(null);
 *   useScrollReveal(ref);
 *   <section ref={ref}><div data-reveal>...</div></section>
 */
export default function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  options: ScrollRevealOptions = {}
) {
  const {
    y = 18,
    delay = 0,
    duration = 0.7,
    stagger = 0.08,
    start = "top 88%",
    selector = "[data-reveal]",
  } = options;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const targets = container.querySelectorAll(selector);
    if (!targets.length) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set(targets, { opacity: 1, y: 0 });
        return;
      }

      // Guarded so a trigger that fires during ScrollTrigger's own initial
      // refresh cannot start a second tween alongside the manual reveal below.
      let revealed = false;
      const reveal = () => {
        if (revealed) return;
        revealed = true;
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration,
          ease: "power2.out",
          stagger,
          delay,
          onComplete: () => {
            gsap.set(targets, { willChange: "auto" });
          },
        });
      };

      try {
        // Hidden state is applied here, in JS, never in CSS. See the note at
        // the top of this file.
        gsap.set(targets, { opacity: 0, y, willChange: "transform, opacity" });

        const trigger = ScrollTrigger.create({
          trigger: container,
          start,
          once: true,
          onEnter: reveal,
        });

        // `onEnter` only fires on a scroll. When the page is opened directly at
        // /#work, or a hash jump outruns hydration, the container is already
        // inside the trigger range before the trigger exists — reveal it now
        // instead of waiting for a scroll that may never come.
        if (trigger.isActive) reveal();
      } catch {
        // Anything that throws between hiding and wiring the trigger would
        // otherwise strand the content at opacity 0. Show it instead.
        gsap.set(targets, { opacity: 1, y: 0, clearProps: "willChange" });
      }
    }, container);
    scheduleTriggerRefresh();

    return () => ctx.revert();
  }, [containerRef, y, delay, duration, stagger, start, selector]);
}
