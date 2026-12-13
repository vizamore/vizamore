import type { Transition } from "motion/react";

/**
 * The site's springs, one family so everything moves alike. Motion's
 * "visualDuration" is how long the move looks; "bounce" is the overshoot.
 * Opacity never bounces: it gets a short plain fade beside the spring.
 */

/** Selected pills and toggles: settles quickly with one soft overshoot. */
export const springBounce: Transition = { type: "spring", bounce: 0.3, visualDuration: 0.42 };

/** Panels, lists and layout changes: fluid, a gentle overshoot. Also the MotionConfig default. */
export const springSoft: Transition = {
  type: "spring",
  bounce: 0.22,
  visualDuration: 0.48,
  opacity: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
};

/** Small things that appear (toasts, menu items, swapped fields): a livelier pop. */
export const springPop: Transition = {
  type: "spring",
  bounce: 0.36,
  visualDuration: 0.4,
  opacity: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
};

/** Exits are quick and plain, so the next thing can arrive. */
export const exitQuick: Transition = { duration: 0.14, ease: [0.4, 0, 1, 1] };
