"use client";

import { useEffect, useState } from "react";
import Link from "@/components/site/link";
import { AnimatePresence, motion } from "motion/react";
import { Compass, Home, Menu, Phone, Route, TreePalm, UserRound, X, Stamp } from "@vizamore/ui/icons";
import { cn, LiquidPill, useLiquidRefraction } from "@vizamore/ui";
import { nav, site } from "@/config/site";
import { useBarePath, useLang, useTr } from "@/i18n/client";
import { Logo } from "./logo";
import { PrefsToggles } from "./prefs-toggles";

function useScrolled(threshold = 48) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [threshold]);
  return scrolled;
}

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const t = useTr();
  const lang = useLang();
  const pathname = useBarePath();
  const scrolled = useScrolled();
  const [menu, setMenu] = useState(false);
  const isHome = pathname === "/";
  const framed = isHome && !scrolled;
  // The floating bar is liquid glass: page content bends through its rim as it scrolls under.
  const bar = useLiquidRefraction<HTMLDivElement>({ blur: 2 });
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const label = (n: { label: string; ar: string }) => (lang === "ar" ? n.ar : n.label);

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[80] focus:rounded-pill focus:bg-deep focus:px-4 focus:py-2 focus:text-snow">
        {t("Skip to content", "انتقل إلى المحتوى")}
      </a>
      {/* On the home page the header starts inside the hero frame's top edge;
          once you scroll, the frame lets go and it becomes a floating bar.
          In dark mode the photo's top scrim turns Deep Sea, so the header follows the theme. */}
      {/* layoutScroll on a fixed element tells Motion the nav pill lives in the
          viewport, so page scroll never enters its slide (see MobileTabBar). */}
      <motion.header
        layoutScroll
        data-framed={framed || undefined}
        className={cn(
          "fixed inset-x-0 z-50 transition-[top] duration-500 ease-[var(--ease-out)]",
          framed ? "top-[22px] lg:top-[30px]" : "top-[max(8px,env(safe-area-inset-top))] lg:top-3",
        )}
      >
        <div
          className={cn(
            "mx-auto transition-[max-width,padding] duration-500 ease-[var(--ease-out)]",
            framed ? "max-w-full px-[22px] lg:px-[calc(1.5rem+6px+14px)]" : "max-w-[calc(var(--container)+3rem)] px-3 sm:px-4",
          )}
        >
          <div
            ref={bar.ref}
            style={framed ? undefined : bar.style}
            className={cn(
              "flex items-center justify-between gap-3 ps-5 pe-2 transition-[background-color,box-shadow,height,border-radius] duration-500 max-sm:ps-4",
              framed ? "h-[60px] rounded-pill bg-transparent lg:h-[68px]" : "liquid-glass h-[64px] rounded-pill [--lg-tint:var(--lg-tint-bar)]",
            )}
          >
            {framed ? null : bar.svg}
            <Logo height={42} imgClassName="max-lg:h-[36px] max-lg:w-auto max-[400px]:h-[30px]" />
            <nav aria-label={t("Main", "الرئيسية")} className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {nav.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active(n.href) ? "page" : undefined}
                      className={cn(
                        "vz-press relative inline-flex h-11 items-center rounded-pill px-4 text-[0.975rem] font-bold outline-hidden transition-colors duration-200 focus-visible:shadow-[var(--focus-ring)]",
                        // Selected: a dark glass pill (it turns light in dark mode). Hover only changes the colour.
                        active(n.href) ? "text-snow" : "text-ink-700 hover:text-sky-700",
                      )}
                    >
                      {active(n.href) ? <LiquidPill layoutId="nav-pill" tone="dark" /> : null}
                      <span className="relative">{label(n)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center gap-1.5">
              <PrefsToggles />
              <Link
                href={signedIn ? "/account" : "/track"}
                className="hidden h-12 items-center gap-2.5 rounded-pill bg-sky-100 ps-1.5 pe-4 text-[0.95rem] font-bold text-sky-900 shadow-[inset_0_0_0_1px_var(--color-sky-200)] outline-hidden transition-colors hover:bg-sky-200 focus-visible:shadow-[var(--focus-ring)] xl:inline-flex"
              >
                <span aria-hidden className="grid size-9 place-items-center rounded-full bg-snow text-sky-600 shadow-sm">
                  <Route className="size-[18px]" />
                </span>
                {signedIn ? t("My enquiries", "طلباتي") : t("Track my enquiry", "تابع طلبي")}
              </Link>
              <Link
                href="/contact"
                className="hidden h-12 items-center gap-2 rounded-pill bg-deep px-5 text-[0.95rem] font-bold text-snow outline-hidden transition-colors hover:bg-ink-800 focus-visible:shadow-[var(--focus-ring)] md:inline-flex"
              >
                <Phone aria-hidden className="size-4" />
                {t("Talk to us", "تحدث إلينا")}
              </Link>
              <button
                type="button"
                onClick={() => setMenu(true)}
                aria-expanded={menu}
                aria-controls="mobile-menu"
                className="grid size-12 place-items-center rounded-full text-deep outline-hidden hover:bg-white/70 focus-visible:shadow-[var(--focus-ring)] lg:hidden"
              >
                <Menu aria-hidden className="size-6" />
                <span className="sr-only">{t("Open menu", "فتح القائمة")}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menu ? (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("Menu", "القائمة")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="glass glass-strong fixed inset-0 z-[60] flex flex-col px-6 pb-8 pt-5"
          >
            <div className="flex items-center justify-between">
              <Logo height={38} />
              <button
                type="button"
                onClick={() => setMenu(false)}
                className="grid size-12 place-items-center rounded-full outline-hidden hover:bg-white/70 focus-visible:shadow-[var(--focus-ring)]"
                autoFocus
              >
                <X aria-hidden className="size-6" />
                <span className="sr-only">{t("Close menu", "إغلاق القائمة")}</span>
              </button>
            </div>
            <nav aria-label={t("Mobile", "قائمة الهاتف")} className="mt-8 flex-1">
              <ul className="space-y-1">
                {[
                  { href: "/", label: "Home", ar: "الرئيسية" },
                  ...nav,
                  { href: "/hotels", label: "Hotels", ar: "الفنادق" },
                  { href: "/insurance", label: "Travel insurance", ar: "تأمين السفر" },
                  { href: "/contact", label: "Contact", ar: "تواصل معنا" },
                ].map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.04 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}>
                    <Link
                      href={n.href}
                      aria-current={active(n.href) ? "page" : undefined}
                      className={cn("flex h-14 items-center text-[1.75rem] font-extrabold tracking-[-0.015em]", active(n.href) ? "text-sky-700" : "text-deep")}
                    >
                      {label(n)}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="grid gap-3">
              <Link href={signedIn ? "/account" : "/track"} className="flex h-14 items-center justify-center gap-2 rounded-pill bg-white text-lg font-bold text-deep shadow-sm">
                <UserRound aria-hidden className="size-5" />
                {signedIn ? t("My enquiries", "طلباتي") : t("Track an enquiry", "تابع طلبًا")}
              </Link>
              <a href={site.phones[0]!.href} className="flex h-14 items-center justify-center gap-2 rounded-pill bg-deep text-lg font-bold text-snow">
                <Phone aria-hidden className="size-5" />
                {t("Call", "اتصل على")} <span dir="ltr" className="font-data">{site.phones[0]!.display}</span>
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

/** Floating bottom navigation on phones (after the travel-app reference). */
export function MobileTabBar({ signedIn }: { signedIn: boolean }) {
  const t = useTr();
  const dock = useLiquidRefraction<HTMLUListElement>({ blur: 2 });
  const pathname = useBarePath();
  const items = [
    { href: "/", label: t("Home", "الرئيسية"), icon: Home },
    { href: "/visas", label: t("Visas", "التأشيرات"), icon: Stamp },
    { href: "/tours", label: t("Tours", "الرحلات"), icon: TreePalm },
    { href: "/flights", label: t("More", "المزيد"), icon: Compass },
    { href: signedIn ? "/account" : "/account/sign-in", label: t("Account", "حسابي"), icon: UserRound },
  ];
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("/").slice(0, 2).join("/")));
  // Always on screen: a floating liquid-glass dock. No fade or blur strip behind
  // it; the page scrolls freely underneath and bends through the glass rim.
  // layoutScroll on the fixed <nav>: Motion then measures the sliding pill in
  // the viewport, not the page. Without it, switching tabs after scrolling (the
  // new page opens at the top) made the pill drop in from the old scroll distance.
  return (
    <motion.nav
      layoutScroll
      aria-label={t("Quick", "روابط سريعة")}
      data-tabbar
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul ref={dock.ref} style={dock.style} className="liquid-glass pointer-events-auto flex items-center gap-1 rounded-pill p-1.5 [--lg-tint:var(--lg-tint-dock)]">
        {dock.svg}
        {items.map(({ href, label, icon: Icon }) => {
          const on = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "vz-press relative flex h-12 min-w-14 flex-col items-center justify-center rounded-pill px-3 text-[0.6875rem] font-bold outline-hidden focus-visible:shadow-[var(--focus-ring)]",
                  on ? "text-snow" : "text-ink-700",
                )}
              >
                {on ? <LiquidPill layoutId="tab-pill" tone="dark" /> : null}
                <Icon aria-hidden className="relative size-5" />
                <span className="relative mt-0.5 leading-none">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
