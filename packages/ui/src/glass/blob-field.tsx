"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { cn } from "../cn";

type Blob = { color: string; size: string; x: string; y: string; opacity: number };

const SETS: Record<"page" | "sky" | "deep", Blob[]> = {
  // Behind Snowy White sections: mostly sky, one small coral spark.
  page: [
    { color: "var(--color-sky-200)", size: "62vmax", x: "-12%", y: "-18%", opacity: 0.75 },
    { color: "var(--color-sky-300)", size: "48vmax", x: "62%", y: "8%", opacity: 0.6 },
    { color: "var(--color-sky-100)", size: "56vmax", x: "18%", y: "58%", opacity: 0.85 },
    { color: "var(--color-sky-400)", size: "30vmax", x: "78%", y: "70%", opacity: 0.32 },
    { color: "var(--color-coral-200)", size: "18vmax", x: "40%", y: "30%", opacity: 0.35 },
  ],
  // Inside Sky bands.
  sky: [
    { color: "var(--color-sky-400)", size: "60vmax", x: "-10%", y: "-30%", opacity: 0.7 },
    { color: "var(--color-sky-800)", size: "50vmax", x: "60%", y: "30%", opacity: 0.55 },
    { color: "var(--color-sky-300)", size: "36vmax", x: "30%", y: "60%", opacity: 0.35 },
    { color: "var(--color-sky-500)", size: "40vmax", x: "80%", y: "-20%", opacity: 0.6 },
  ],
  // Inside Deep Sea panels.
  deep: [
    { color: "var(--color-sky-700)", size: "55vmax", x: "-15%", y: "-25%", opacity: 0.55 },
    { color: "var(--color-sky-900)", size: "50vmax", x: "55%", y: "35%", opacity: 0.8 },
    { color: "var(--color-sky-500)", size: "26vmax", x: "70%", y: "-10%", opacity: 0.35 },
    { color: "var(--color-coral-500)", size: "14vmax", x: "20%", y: "70%", opacity: 0.25 },
  ],
};

/**
 * Soft out-of-focus blobs drifting slowly behind content. Each blob is a
 * radial gradient that already fades to nothing, so no CSS blur filter is
 * needed; GSAP moves them with transforms only. `fixed` puts the field behind
 * the whole page, otherwise it fills its positioned parent.
 */
export function BlobField({ variant = "page", fixed = false, className }: { variant?: keyof typeof SETS; fixed?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    // Drift only where it's cheap: reduced motion, touch screens and low-core
    // devices keep the blobs still (they still read as soft light).
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(pointer: fine)").matches ||
      (navigator.hardwareConcurrency ?? 4) < 4
    ) return;
    const blobs = Array.from(root.querySelectorAll<HTMLElement>("[data-blob]"));
    const ctx = gsap.context(() => {
      blobs.forEach((el, i) => {
        const drift = () =>
          gsap.to(el, {
            xPercent: gsap.utils.random(-22, 22),
            yPercent: gsap.utils.random(-18, 18),
            duration: gsap.utils.random(18, 30),
            ease: "sine.inOut",
            onComplete: drift,
          });
        gsap.delayedCall(i * 0.6, drift);
      });
    }, root);
    const onVis = () => (document.hidden ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none overflow-hidden", fixed ? "fixed inset-0 -z-10" : "absolute inset-0 -z-0", className)}
    >
      {SETS[variant].map((b, i) => (
        <div
          key={i}
          data-blob
          className="absolute rounded-full will-change-transform"
          style={{
            width: b.size,
            height: b.size,
            left: b.x,
            top: b.y,
            opacity: b.opacity,
            background: `radial-gradient(circle at 50% 50%, ${b.color} 0%, color-mix(in srgb, ${b.color} 55%, transparent) 32%, transparent 68%)`,
          }}
        />
      ))}
    </div>
  );
}
