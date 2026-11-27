"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { RevealText, buttonClass, cn } from "@vizamore/ui";
import { PackageCard, type PackageCardData } from "@/components/cards/package-card";

export function PackagesSection({ packages, categories }: { packages: PackageCardData[]; categories: string[] }) {
  const [cat, setCat] = useState("All");
  const tabs = ["All", ...categories];
  const shown = (cat === "All" ? packages : packages.filter((p) => p.category === cat)).slice(0, 3);

  return (
    <section aria-labelledby="tours-title" className="section band-tint relative">
      <div className="container-vz">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div>
            <RevealText as="h2" className="h2 max-w-[18ch] lg:max-w-none">
              <span id="tours-title">Holidays we plan end to <span className="charm text-coral-700">end</span></span>
            </RevealText>
            <p className="lead mt-3 lg:max-w-[64ch]">Once the visa is sorted, we can book the rest: flights, hotels, transfers and tours, with the same consultant.</p>
          </div>
          <Link href={cat === "All" ? "/tours" : `/tours?type=${encodeURIComponent(cat)}`} className="link hidden shrink-0 text-lg font-bold lg:inline">
            See all {cat === "All" ? "tours" : cat.toLowerCase()}
          </Link>
        </div>

        <div className="mt-[clamp(1rem,3svh,1.75rem)]">
          <div role="tablist" aria-label="Holiday type" className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={cat === t}
                onClick={() => setCat(t)}
                className={cn(
                  "relative h-11 shrink-0 rounded-pill px-4 text-[0.95rem] font-bold outline-hidden transition-colors focus-visible:shadow-[var(--focus-ring)]",
                  cat === t ? "text-snow" : "bg-white/70 text-ink-700 hover:bg-white hover:text-deep",
                )}
              >
                {cat === t ? <motion.span layoutId="pkg-tab" className="absolute inset-0 rounded-pill bg-deep" transition={{ type: "spring", stiffness: 420, damping: 36 }} /> : null}
                <span className="relative">{t}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="mt-[clamp(1.25rem,3.5svh,2.5rem)] grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 [&>*:nth-child(3)]:max-lg:hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <motion.div
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              >
                <PackageCard p={p} tileOnPhone />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-[clamp(1.25rem,4svh,3rem)] flex justify-center lg:hidden">
          <Link href={cat === "All" ? "/tours" : `/tours?type=${encodeURIComponent(cat)}`} className={buttonClass("secondary", "lg")}>
            See all {cat === "All" ? "tours" : cat.toLowerCase()}
          </Link>
        </div>
      </div>
    </section>
  );
}
