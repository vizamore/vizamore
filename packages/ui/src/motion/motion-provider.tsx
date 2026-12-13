"use client";

import { useEffect, useRef, useState } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { MotionConfig } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { springSoft } from "./springs";

/** easeOutQuint: anchored jumps start briskly and land softly. */
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

let registered = false;
// The live Lenis instance (window.lenis only holds version info in Lenis 1.3).
let currentLenis: {
  scrollTo: (target: string | HTMLElement | number, opts?: { offset?: number; duration?: number; easing?: (t: number) => number }) => void;
} | null = null;
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "expo.out", duration: 0.8 });
  registered = true;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Lenis smooth scrolling on one clock with GSAP: GSAP's ticker drives Lenis,
 * and every Lenis scroll updates ScrollTrigger (pattern from HolidayBud's
 * motion provider). Touch scrolling stays native. Under reduced motion there
 * is no smooth scrolling at all.
 */
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(window.matchMedia("(pointer: fine)").matches), []);
  return fine;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const prefersReduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  // No Lenis for touch: it doesn't smooth touch scrolling, so it would only cost frames.
  const reduced = prefersReduced || !fine;

  useEffect(() => {
    registerGsap();
    document.documentElement.classList.add("js");
  }, []);

  useEffect(() => {
    if (reduced) return;
    function tick(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let cleanup: (() => void) | undefined;
    function attach() {
      const lenis = lenisRef.current?.lenis;
      if (!lenis) {
        raf = requestAnimationFrame(attach);
        return;
      }
      const onScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onScroll);
      currentLenis = lenis;
      ScrollTrigger.refresh();
      cleanup = () => {
        lenis.off("scroll", onScroll);
        currentLenis = null;
      };
    }
    attach();
    return () => {
      cancelAnimationFrame(raf);
      cleanup?.();
    };
  }, [reduced]);

  // Lenis runs on the window (root mode), so it sits beside the page rather
  // than wrapping it. Wrapping meant the tree changed shape once the pointer
  // check ran after hydration, and React rebuilt the whole page: anything
  // clicked or typed in the first second was lost.
  return (
    <MotionConfig reducedMotion="user" transition={springSoft}>
      {children}
      {reduced ? null : (
        <ReactLenis
          root
          ref={lenisRef}
          options={{
            // Lerp instead of a fixed duration: each frame closes 9% of the gap,
            // so a flick glides out and a new wheel tick picks up from where
            // the page is, with no restart or stall between ticks.
            lerp: 0.09,
            wheelMultiplier: 1,
            smoothWheel: true,
            syncTouch: false,
            autoRaf: false,
            anchors: { offset: -96, duration: 1.2, easing: easeOutQuint },
            // Let lists, popovers and dialogs scroll natively instead of the page.
            prevent: (node: HTMLElement) =>
              !!node.closest?.(".vz-popover, .vz-scroll, [data-lenis-prevent], [role='listbox'], [role='dialog'], [data-rac][data-trigger]"),
          }}
        />
      )}
    </MotionConfig>
  );
}

/** Scroll smoothly to an element or the top (falls back to native). */
export function scrollToTarget(target: string | HTMLElement | number, offset = -96) {
  if (currentLenis) {
    currentLenis.scrollTo(target, { offset, duration: 1.2, easing: easeOutQuint });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
