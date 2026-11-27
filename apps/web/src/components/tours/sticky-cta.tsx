"use client";

import { useEffect, useState } from "react";
import { ArrowDown } from "@vizamore/ui/icons";
import { scrollToTarget } from "@vizamore/ui";

/**
 * Phones: a coral bar pinned above the tab bar that jumps to the enquiry form
 * (after the travel-app reference's "Book now"). Hides once the form is on screen.
 */
export function StickyTourCta() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const form = document.getElementById("book");
    if (!form) return;
    const io = new IntersectionObserver(([e]) => setHidden(!!e?.isIntersecting), { rootMargin: "0px 0px -20% 0px" });
    io.observe(form);
    return () => io.disconnect();
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-[calc(var(--tabbar-h)+12px)] z-30 px-4 transition-[opacity,transform] duration-300 lg:hidden ${hidden ? "pointer-events-none translate-y-4 opacity-0" : ""}`}
    >
      <button
        type="button"
        onClick={() => scrollToTarget("#book", -90)}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-pill bg-coral-500 text-[1.0625rem] font-bold text-deep shadow-[0_14px_30px_-10px_rgba(10,30,43,0.45)]"
      >
        Get info on this trip
      </button>
    </div>
  );
}
