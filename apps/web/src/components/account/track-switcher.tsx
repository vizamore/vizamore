"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn, LiquidPill } from "@vizamore/ui";
import { AtSign, Ticket } from "@vizamore/ui/icons";
import { SignInForm } from "./sign-in-form";
import { TrackForm } from "./track-form";
import { useTr } from "@/i18n/client";

type Way = "email" | "phone";


const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * One card: pick how to look the enquiry up and the fields change to match.
 * The selected pill slides between the two choices, the card eases to the new
 * height, and the fields slide in from the side they were chosen from.
 */
export function TrackSwitcher({ initial = "email" }: { initial?: Way }) {
  const t = useTr();
  const WAYS: { value: Way; label: string; short: string; icon: typeof AtSign }[] = [
    { value: "email", label: t("Email", "البريد الإلكتروني"), short: t("Email", "البريد"), icon: AtSign },
    { value: "phone", label: t("Reference and phone", "الرقم المرجعي والهاتف"), short: t("Reference", "الرقم المرجعي"), icon: Ticket },
  ];
  const [way, setWay] = useState<Way>(initial);
  const [dir, setDir] = useState(0);
  const reduce = useReducedMotion();

  function pick(next: Way) {
    if (next === way) return;
    setDir(next === "phone" ? 1 : -1);
    setWay(next);
  }

  return (
    <div className="glass glass-strong overflow-hidden rounded-xl p-4 sm:p-7">
      <div role="tablist" aria-label={t("Track with", "تابع باستخدام")} className="grid grid-cols-2 gap-1 rounded-pill bg-white/60 p-1 shadow-[inset_0_0_0_1px_rgba(10,30,43,0.06)]">
        {WAYS.map((w) => {
          const on = way === w.value;
          return (
            <button
              key={w.value}
              role="tab"
              type="button"
              id={`track-tab-${w.value}`}
              aria-selected={on}
              aria-controls="track-panel"
              onClick={() => pick(w.value)}
              className={cn(
                "vz-press relative flex h-12 min-w-0 items-center justify-center gap-2 rounded-pill px-3 text-[0.95rem] font-bold outline-hidden transition-colors duration-200 focus-visible:shadow-[var(--focus-ring)]",
                on ? "text-snow" : "text-ink-700 hover:text-deep",
              )}
            >
              {on ? (
                <LiquidPill layoutId="track-way-pill" tone="dark" {...(reduce ? { transition: { duration: 0 } } : {})} />
              ) : null}
              <w.icon aria-hidden className="relative size-[18px] shrink-0" />
              <span className="relative truncate">
                <span className="sm:hidden">{w.short}</span>
                <span className="hidden sm:inline">{w.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <motion.div
        id="track-panel"
        role="tabpanel"
        aria-label={t("Your details", "بياناتك")}
        layout={!reduce}
        transition={{ duration: 0.35, ease: EASE }}
        className="relative mt-5"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={way}
            custom={dir}
            variants={{
              // The new fields slide in from the side of the tab that was picked (mirrored in Arabic).
              enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 28 * (typeof document !== "undefined" && document.dir === "rtl" ? -1 : 1) }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -28 * (typeof document !== "undefined" && document.dir === "rtl" ? -1 : 1) }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
          >
            {way === "phone" ? <TrackForm bare /> : <SignInForm bare />}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
