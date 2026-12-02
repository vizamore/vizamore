"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { cn } from "./cn";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -";

/**
 * Departures-board text: when `text` changes, each character flips through a
 * few glyphs before settling, like a split-flap board. Readers get the final
 * text straight away (the animated copy is aria-hidden).
 */
export function SplitFlap({ text, className, play = true }: { text: string; className?: string; play?: boolean }) {
  const [shown, setShown] = useState(text);
  const prev = useRef(text);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!play || prev.current === text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      prev.current = text;
      setShown(text);
      return;
    }
    const target = text.toUpperCase();
    const from = prev.current.toUpperCase();
    prev.current = text;
    const len = Math.max(target.length, from.length);
    const state = { t: 0 };
    const tween = gsap.to(state, {
      t: 1,
      duration: 0.9,
      ease: "power1.out",
      onUpdate: () => {
        let out = "";
        for (let i = 0; i < len; i++) {
          const settleAt = 0.35 + (i / len) * 0.6;
          if (state.t >= settleAt) out += target[i] ?? "";
          else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setShown(out);
      },
      onComplete: () => setShown(text),
    });
    return () => {
      tween.kill();
    };
  }, [text, play]);

  return (
    <span dir="ltr" className={cn("relative inline-block", className)}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden className="font-data tabular-nums">
        {shown}
      </span>
    </span>
  );
}

export type BoardTone = "neutral" | "info" | "progress" | "success" | "muted" | "attention";

const TONES: Record<BoardTone, string> = {
  neutral: "bg-ink-100 text-ink-800",
  info: "bg-sky-100 text-sky-800",
  progress: "bg-sky-600 text-snow",
  success: "bg-success-bg text-success",
  muted: "bg-ink-100 text-ink-600",
  attention: "bg-warning-bg text-warning",
};

/** A status chip set like a departures-board status cell. */
export function BoardStatus({ label, tone = "neutral", className, animate = false }: { label: string; tone?: BoardTone; className?: string; animate?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-sm px-2.5 font-data text-[0.8125rem] font-semibold uppercase tracking-[0.06em]",
        TONES[tone],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full bg-current", tone === "progress" && "opacity-80")} />
      {animate ? <SplitFlap text={label} /> : label}
    </span>
  );
}
