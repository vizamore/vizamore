"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "@vizamore/ui/icons";
import { cn, springBounce } from "@vizamore/ui";
import { useBarePath, useLang, useTr } from "@/i18n/client";
import { localePath } from "@/i18n/lang";

type Theme = "light" | "dark";

/** Reads and sets the site theme (data-theme on <html>, remembered per browser). */
function useTheme(): [Theme | null, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
    // Follow the system while the visitor hasn't picked one.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem("vz-theme");
      } catch {}
      if (stored) return;
      const t = mq.matches ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", t);
      setTheme(t);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const set = (t: Theme) => {
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem("vz-theme", t);
    } catch {}
    setTheme(t);
  };
  return [theme, set];
}

const btn =
  "vz-press relative grid size-11 place-items-center rounded-full text-ink-700 outline-hidden transition-colors hover:text-sky-700 focus-visible:shadow-[var(--focus-ring)]";

/**
 * Two small toggles side by side in one capsule: light/dark and English/Arabic.
 * The language switch is a link to the same page in the other language.
 */
export function PrefsToggles({ className }: { className?: string }) {
  const t = useTr();
  const lang = useLang();
  const bare = useBarePath();
  const [theme, setTheme] = useTheme();
  const other = lang === "ar" ? "en" : "ar";
  const dark = theme === "dark";

  return (
    <div className={cn("flex h-12 items-center gap-0.5 rounded-pill bg-sky-100/70 p-0.5 shadow-[inset_0_0_0_1px_var(--color-sky-200)]", className)}>
      <button
        type="button"
        onClick={() => setTheme(dark ? "light" : "dark")}
        aria-pressed={theme ? dark : undefined}
        aria-label={t("Dark mode", "الوضع الداكن")}
        title={dark ? t("Switch to light mode", "التبديل إلى الوضع الفاتح") : t("Switch to dark mode", "التبديل إلى الوضع الداكن")}
        className={btn}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={dark ? "moon" : "sun"}
            initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
            transition={springBounce}
            className="grid place-items-center"
          >
            {dark ? <Moon aria-hidden className="size-[19px] text-sky-600" /> : <Sun aria-hidden className="size-5 text-sky-600" />}
          </motion.span>
        </AnimatePresence>
      </button>
      <NextLink
        href={localePath(bare, other)}
        hrefLang={other}
        lang={other}
        aria-label={other === "ar" ? "العربية" : "English"}
        title={other === "ar" ? "عرض الموقع بالعربية" : "View the site in English"}
        className={cn(btn, "text-[0.95rem] font-extrabold")}
      >
        {/* Tajawal sits its letters low in the line box; "ع" is lifted so it reads centred. */}
        <span
          aria-hidden
          className={other === "ar" ? "block -translate-y-[5px] font-[family-name:var(--font-tajawal)] text-[1.2rem] leading-none" : "font-data text-[0.85rem] tracking-wide"}>
          {other === "ar" ? "ع" : "EN"}
        </span>
      </NextLink>
    </div>
  );
}
