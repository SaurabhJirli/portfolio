"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * One restrained entrance for the hero. Isolated into its own client component
 * so the hero's content stays a server component and never enters the client
 * bundle — only this effect ships as JavaScript.
 *
 * Conventions match `lib/useScrollReveal`, with one deliberate difference: a
 * ScrollTrigger is not used. The hero is already in view on load, so a
 * scroll-position trigger would measure a section that never scrolls and buy
 * nothing. This is a plain one-shot timeline.
 *
 * The hidden starting state is applied in JavaScript, never in CSS, so with
 * JavaScript disabled — or if the GSAP chunk fails to load — the hero content is
 * simply visible.
 */
export default function HeroEntrance({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const targets = root.querySelectorAll("[data-hero-reveal]");
    if (!targets.length) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set(targets, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(targets, {
        opacity: 0,
        y: 13,
        willChange: "transform, opacity",
      });

      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
        stagger: 0.06,
        onComplete: () => {
          gsap.set(targets, { willChange: "auto" });
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return <div ref={ref}>{children}</div>;
}
