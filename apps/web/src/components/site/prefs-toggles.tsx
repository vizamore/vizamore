"use client";

import { useLayoutEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "@vizamore/ui/icons";
import { cn, springBounce } from "@vizamore/ui";
import { useBarePath, useLang, useTr } from "@/i18n/client";
import { localePath } from "@/i18n/lang";
import { rippleTransition, waitFor } from "@/lib/ripple";

type Theme = "light" | "dark";

/** Reads and sets the site theme (data-theme on <html>, remembered per browser). */
function useTheme(): [Theme | null, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme | null>(null);
  // A layout effect, before paint: switching language redraws <html> and drops
  // data-theme, so the saved choice is put back before anything shows (and
  // before the language ripple takes its snapshot).
  useLayoutEffect(() => {
    // Light by default; the device setting is not followed (only this toggle changes it).
    let saved: Theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    try {
      if (localStorage.getItem("vz-theme") === "dark") saved = "dark";
      else if (localStorage.getItem("vz-theme") === "light") saved = "light";
    } catch {}
    document.documentElement.setAttribute("data-theme", saved);
    setTheme(saved);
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

// Each toggle is its own round pill, sized like the header's other controls.
const btn =
  "vz-press relative grid size-12 place-items-center rounded-full bg-sky-100/70 text-ink-700 shadow-[inset_0_0_0_1px_var(--color-sky-200)] outline-hidden transition-colors hover:text-sky-700 focus-visible:shadow-[var(--focus-ring)]";

/**
 * Two small toggles side by side, each in its own pill: light/dark and
 * English/Arabic. The language switch is a link to the same page in the other language.
 * Both change the page with a liquid ripple that spreads out from the button.
 */
export function PrefsToggles({ className }: { className?: string }) {
  const t = useTr();
  const lang = useLang();
  const bare = useBarePath();
  const [theme, setTheme] = useTheme();
  const other = lang === "ar" ? "en" : "ar";
  const dark = theme === "dark";
  const router = useRouter();
  const href = localePath(bare, other);

  // The new theme is in the DOM before the ripple snapshot (flushSync), so the icon swaps with it.
  const toggleTheme = (e: MouseEvent<HTMLButtonElement>) =>
    rippleTransition(e.currentTarget, () => flushSync(() => setTheme(dark ? "light" : "dark")));

  // Plain clicks only: new-tab and modified clicks keep the normal link behaviour.
  const switchLanguage = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    rippleTransition(e.currentTarget, async () => {
      router.push(href);
      // The ripple reveals the other language once its page has rendered.
      await waitFor(() => document.documentElement.lang.startsWith(other));
    });
  };

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <button
        type="button"
        onClick={toggleTheme}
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
        href={href}
        onClick={switchLanguage}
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
