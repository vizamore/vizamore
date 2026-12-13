"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { cn } from "../cn";
import { registerGsap } from "./motion-provider";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Where a reveal starts. On phones the bottom tab bar covers the last strip of
 * the screen, so an element only counts as in view once it clears the bar.
 * Re-evaluated on every ScrollTrigger refresh (resize, rotation).
 */
function revealStart(desktop: string) {
  return () => {
    const bar = document.querySelector<HTMLElement>("[data-tabbar]");
    const h = bar && getComputedStyle(bar).display !== "none" ? bar.getBoundingClientRect().height : 0;
    return h ? `top bottom-=${Math.round(h + 32)}` : desktop;
  };
}

/**
 * Heading reveal: lines rise out of a mask, one after another, as the heading
 * enters the viewport. Server-rendered text is final and readable; the split
 * only happens in the browser, and never under reduced motion.
 */
export function RevealText({
  as: Tag = "h2",
  children,
  className,
  delay = 0,
  immediate = false,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Play on mount instead of on scroll (above the fold). */
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    registerGsap();
    let split: SplitText | undefined;
    let ctx: gsap.Context | undefined;
    let cancelled = false;
    // Split once the real fonts are in (line breaks depend on them), animate
    // once, then put the original markup back so nothing re-splits on resize.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "vz-line" });
        gsap.from(split.lines, {
          // Far enough down to sit fully inside the widened mask (see .vz-line-mask).
          yPercent: 150,
          duration: 1.05,
          ease: "expo.out",
          stagger: 0.09,
          delay,
          scrollTrigger: immediate ? undefined : { trigger: el, start: revealStart("top 88%"), once: true },
          onComplete: () => split?.revert(),
        });
      }, el);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, [delay, immediate]);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

type RevealEffect = "rise" | "clip" | "clip-up" | "scale" | "fade";

/** Element reveal on scroll. Children are visible without JS. */
export function Reveal({
  as: Tag = "div",
  children,
  className,
  effect = "rise",
  delay = 0,
  stagger,
  start = "top 88%",
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  effect?: RevealEffect;
  delay?: number;
  /** Animate direct children one after another instead of the wrapper. */
  stagger?: number;
  start?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    registerGsap();
    const targets = stagger ? Array.from(el.children) : [el];
    // "clip" wipes in from the start side: left to right, or right to left on RTL pages.
    const rtl = getComputedStyle(el).direction === "rtl";
    const from: gsap.TweenVars =
      effect === "rise"
        ? { y: 28, opacity: 0 }
        : effect === "clip"
          ? { clipPath: rtl ? "inset(0% 0% 0% 100% round 20px)" : "inset(0% 100% 0% 0% round 20px)" }
          : effect === "clip-up"
            ? { clipPath: "inset(100% 0% 0% 0% round 20px)" }
            : effect === "scale"
              ? { scale: 0.94, opacity: 0 }
              : { opacity: 0 };
    const ctx = gsap.context(() => {
      // Cards carry a CSS spring on transform (.vz-lift); left on, it would
      // chase every frame GSAP writes and the reveal would lag behind.
      gsap.set(targets, { transition: "none" });
      gsap.from(targets, {
        ...from,
        // Rising and scaling cards land with a small overshoot, like the
        // springs elsewhere; wipes and fades stay smooth.
        duration: effect.startsWith("clip") ? 1.2 : effect === "fade" ? 0.9 : 1,
        ease: effect.startsWith("clip") ? "expo.inOut" : effect === "rise" ? "back.out(1.3)" : effect === "scale" ? "back.out(1.6)" : "expo.out",
        delay,
        stagger: stagger ?? 0,
        clearProps: "clipPath,transform,opacity,transition",
        scrollTrigger: { trigger: el, start: revealStart(start), once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [effect, delay, stagger, start]);
  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}

/** Gentle vertical parallax for hero imagery (brand allows this once per page). */
export function Parallax({ children, className, amount = 8 }: { children: ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    registerGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: 0 },
        { yPercent: amount, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top top", end: "bottom top", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, [amount]);
  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}

/** Draws an SVG path (stroke) as it scrolls into view. Put data-draw on the paths. */
export function DrawOnScroll({ children, className, scrub = true }: { children: ReactNode; className?: string; scrub?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    registerGsap();
    const paths = Array.from(el.querySelectorAll<SVGPathElement>("[data-draw]"));
    const ctx = gsap.context(() => {
      paths.forEach((p) => {
        const len = p.getTotalLength();
        // Dotted lines draw through an SVG <mask> whose solid path carries data-draw.
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(p, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: scrub ? { trigger: el, start: "top 75%", end: "bottom 60%", scrub: 0.8 } : { trigger: el, start: "top 80%", once: true },
        });
      });
    }, el);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [scrub]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
