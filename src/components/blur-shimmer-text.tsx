"use client";

import * as React from "react";
import type { Transition, Variants } from "motion/react";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";

/**
 * Blur Shimmer Text — loops phrases, one at a time, each arriving through a
 * per-character blur-and-fade.
 *
 * ---------------------------------------------------------------------------
 * Provenance — this is a port, not a reinterpretation
 * ---------------------------------------------------------------------------
 * Behaviour is taken from `.reference/ratneshc/src/components/blur-shimmer-text.tsx`
 * (byte-identical to its `registry/components/blur-shimmer-text/` copy). It is
 * used live in `components/portfolio/profile-header.tsx` as
 * `blur={4} interval={2}` under the name, and demoed in
 * `registry/examples/blur-shimmer-text-demo.tsx`. The reference homepage renders
 * `ProfileHeader` then `Overview` — a name, the shimmer line, and one plain
 * paragraph. There is no oversized headline anywhere in it.
 *
 * The reference animates with `motion/react` and `AnimatePresence`, and so does
 * this. `motion` is a dependency solely for this component; it is used nowhere
 * else in the project, and it is why the ramp shape, the overlap and the exit
 * timing match exactly rather than approximately.
 *
 * ---------------------------------------------------------------------------
 * What is preserved from the reference, line for line
 * ---------------------------------------------------------------------------
 *   inline-grid wrapper                    every phrase shares one grid cell
 *   invisible sizers, aria-hidden          reserve the width of the LONGEST
 *                                          phrase, so swapping cannot reflow
 *   per-character split, inline-block      `filter` needs a non-inline box
 *   whitespace-pre                         keeps inter-word spaces
 *   AnimatePresence                        owns the exiting phrase; it is the
 *                                          one element whose key changes
 *   one keyed motion element               the visible phrase
 *   motion.span per character              animated individually
 *   initial  { filter: blur(Npx), opacity: 0 }
 *   animate  { filter: blur(0px), opacity: 1 }
 *   exit     { filter: blur(Npx), opacity: 0 }
 *   delay = (i * duration) / phraseLength  length-normalised, so the stagger
 *                                          spans exactly one duration however
 *                                          long the phrase is
 *   transition { duration: 0.5 }           the reference default
 *   setInterval(interval * 1000)           a flat tick
 *
 * The four departures, each deliberate and each explained at its site:
 *   1. Sizer keys are namespaced. See the note on keys below.
 *   2. `prefers-reduced-motion` is honoured. The reference does not handle it, and
 *      it must here.
 *   3. The visible phrase is gated on hydration. The reference server-renders
 *      `opacity: 0; filter: blur(4px)` and therefore ships invisible identity
 *      text to a visitor without JavaScript. See the `mounted` effect below.
 *   4. `clsx` replaces the reference's `cn` shim, per this project's convention.
 */

/** Reference defaults. */
const DEFAULT_INTERVAL_S = 2;
const DEFAULT_BLUR_PX = 6;
const DEFAULT_TRANSITION: Transition = { duration: 0.5 };

type MotionElement =
  | typeof motion.p
  | typeof motion.span
  | typeof motion.code
  | typeof motion.h1
  | typeof motion.h2
  | typeof motion.h3;

export type BlurShimmerTextProps = {
  /** Phrases to loop through, in order. */
  texts: string[];
  /** Element to render the visible phrase as. @defaultValue motion.p */
  as?: MotionElement;
  /** Merged onto the grid that reserves the phrase box. */
  className?: string;
  /** Seconds each phrase rests before the next starts arriving. */
  interval?: number;
  /** Blur radius in pixels at the peak of the effect. */
  blur?: number;
  /** Motion transition for the blur sweep. */
  transition?: Transition;
  /** Overrides the variants built from `blur`. */
  variants?: Variants;
};

export function BlurShimmerText({
  as,
  className,
  interval = DEFAULT_INTERVAL_S,
  blur = DEFAULT_BLUR_PX,
  transition = DEFAULT_TRANSITION,
  variants,
  texts,
}: BlurShimmerTextProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [reduced, setReduced] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  /* Reduced motion, watched live rather than sampled once, so enabling it
     mid-session stops the rotation immediately.

     Two halves. The interval is not started, so the phrase never changes. And
     the `AnimatePresence` is replaced with a plain span, so there are no
     per-character animation elements at all — nothing can blur or fade, rather
     than an animation being started and then visually suppressed. */
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  /* Have we hydrated?
     This is departure 3 above, and it is the one that matters most, because it
     fixes a real failure mode the reference has.

     The visible phrase is a `motion` element with `initial="initial"`, i.e.
     `filter: blur(4px); opacity: 0`. Motion writes that initial state into the
     server-rendered HTML as an inline `style`. So with JavaScript disabled — or
     in the window between the HTML arriving and hydration finishing — the
     identity line renders as blurred, fully transparent text. The invisible
     sizers still reserve the box, so the result is a correctly-sized empty line
     where the professional identity should be. The reference has this problem and
     it is not worth inheriting.

     Gating on `mounted` means the server, a no-JS visitor and a reduced-motion
     visitor all get the same plain, readable phrase. Once the client takes over,
     the branch flips to the `AnimatePresence` version, that element mounts fresh,
     `initial="initial"` applies, and the reference behaviour runs in full —
     including the first phrase sweeping in. */
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const Component = as ?? (motion.p as typeof motion.p);

  const resolvedVariants: Variants = variants ?? {
    initial: { filter: `blur(${blur}px)`, opacity: 0 },
    animate: { filter: "blur(0px)", opacity: 1 },
    exit: { filter: `blur(${blur}px)`, opacity: 0 },
  };

  React.useEffect(() => {
    if (reduced || !texts || texts.length === 0) return;

    const timeout = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % texts.length);
    }, interval * 1000);

    return () => clearInterval(timeout);
  }, [texts, interval, reduced]);

  if (!texts || texts.length === 0) return null;

  const duration = (transition.duration as number) || 0.6;
  const current = texts[currentIndex] ?? texts[0];

  /**
   * Keys.
   *
   * The reference keys the invisible sizers with `key={index}` and the visible
   * phrase with `key={currentIndex}`. Those are the same integer space, and both
   * end up as children of the same `inline-grid` — so on the first tick the
   * parent holds keys `[0, 1, 2, 0]` and React reports two children with the
   * same key. Namespacing the sizers as `sizer-${index}` removes the collision
   * without touching the animation: `AnimatePresence` still sees the visible
   * phrase's key change from `currentIndex` to the next index, which is the only
   * thing it uses the key for.
   *
   * Character keys stay bare integers, exactly as the reference has them. Each
   * phrase is its own element with its own children list, so `[0, 1, 2…]` is
   * scoped per phrase and cannot collide with the next phrase's, including while
   * the two overlap mid-swap.
   */
  return (
    <div className={clsx("inline-grid", className)}>
      {texts.map((text, index) => (
        <span
          key={`sizer-${index}`}
          className="invisible col-start-1 row-start-1 block whitespace-nowrap"
          aria-hidden="true"
        >
          {text.split("").map((char, i) => (
            <span key={i} className="inline-block whitespace-pre">
              {char}
            </span>
          ))}
        </span>
      ))}

      {mounted && !reduced ? (
        <AnimatePresence>
          <Component
            key={currentIndex}
            className="col-start-1 row-start-1 block whitespace-nowrap"
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {current.split("").map((char, i) => {
              const staggerDelay = (i * duration) / current.length;

              return (
                <motion.span
                  key={i}
                  variants={resolvedVariants}
                  transition={{
                    ...transition,
                    delay: staggerDelay,
                  }}
                  className="inline-block whitespace-pre"
                >
                  {char}
                </motion.span>
              );
            })}
          </Component>
        </AnimatePresence>
      ) : (
        /* The static phrase. This is what the server sends, what a visitor
           without JavaScript gets, and what a reduced-motion visitor holds for
           the whole session. No `style`, no opacity, no blur — plain readable
           text in every one of those cases.

           Both branches use the same `col-start-1 row-start-1` cell and the same
           `whitespace-nowrap`, so swapping between them is layout-neutral and the
           invisible sizers still hold the width of the longest phrase open. */
        <span className="col-start-1 row-start-1 block whitespace-nowrap">
          {current}
        </span>
      )}
    </div>
  );
}

export default BlurShimmerText;
