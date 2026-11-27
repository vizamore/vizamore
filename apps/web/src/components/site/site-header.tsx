"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Compass, Home, Menu, Phone, Route, TreePalm, UserRound, X, Stamp } from "@vizamore/ui/icons";
import { cn } from "@vizamore/ui";
import { nav, site } from "@/config/site";
import { Logo } from "./logo";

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

/**
 * Whether the dark footer is under a phone fade zone, so the fade can blend
 * into Deep Sea there instead of laying a pale band over the footer.
 */
function useFooterUnder(edge: "top" | "bottom") {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const on = () => {
      const footer = document.querySelector("footer");
      if (!footer) return setDark(false);
      const r = footer.getBoundingClientRect();
      setDark(edge === "top" ? r.top < 132 && r.bottom > 0 : r.top < window.innerHeight - 60);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [edge]);
  return dark;
}

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [menu, setMenu] = useState(false);
  const isHome = pathname === "/";
  const framed = isHome && !scrolled;
  const darkTop = useFooterUnder("top");
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-pill focus:bg-deep focus:px-4 focus:py-2 focus:text-snow">
        Skip to content
      </a>
      {/* Phones: a soft fade behind the floating header. Content scrolling up
          dissolves into the page colour here instead of meeting a hard edge. */}
      <div
        aria-hidden
        className={cn(
          "vz-fade-top pointer-events-none fixed inset-x-0 top-0 z-40 h-[calc(132px+env(safe-area-inset-top))] transition-opacity duration-500 lg:hidden",
          darkTop && "vz-fade-dark",
          framed ? "opacity-0" : "opacity-100",
        )}
      />
      {/* On the home page the header starts inside the hero frame's top edge;
          once you scroll, the frame lets go and it becomes a floating bar. */}
      <header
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
            className={cn(
              "flex items-center justify-between gap-4 pl-5 pr-2 transition-[background-color,box-shadow,height,border-radius] duration-500",
              framed
                ? "h-[60px] rounded-pill bg-transparent lg:h-[68px]"
                : "h-[64px] rounded-pill bg-snow/95 shadow-[0_0_0_6px_rgba(254,253,254,0.55),var(--shadow-lg)] backdrop-blur-md",
            )}
          >
            <Logo height={30} />
            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {nav.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active(n.href) ? "page" : undefined}
                      className={cn(
                        "relative inline-flex h-11 items-center rounded-pill px-4 text-[0.975rem] font-bold outline-hidden transition-colors focus-visible:shadow-[var(--focus-ring)]",
                        active(n.href) ? "text-deep" : "text-ink-700 hover:text-deep",
                      )}
                    >
                      {active(n.href) ? (
                        <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-pill bg-white/90 shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 38 }} />
                      ) : null}
                      <span className="relative">{n.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center gap-1.5">
              <Link
                href={signedIn ? "/account" : "/track"}
                className="hidden h-12 items-center gap-2.5 rounded-pill bg-sky-100 pl-1.5 pr-4 text-[0.95rem] font-bold text-sky-900 shadow-[inset_0_0_0_1px_var(--color-sky-200)] outline-hidden transition-colors hover:bg-sky-200 focus-visible:shadow-[var(--focus-ring)] sm:inline-flex"
              >
                <span aria-hidden className="grid size-9 place-items-center rounded-full bg-snow text-coral-600 shadow-sm">
                  <Route className="size-[18px]" />
                </span>
                {signedIn ? "My enquiries" : "Track my enquiry"}
              </Link>
              <Link
                href="/contact"
                className="hidden h-12 items-center gap-2 rounded-pill bg-deep px-5 text-[0.95rem] font-bold text-snow outline-hidden transition-colors hover:bg-ink-800 focus-visible:shadow-[var(--focus-ring)] md:inline-flex"
              >
                <Phone aria-hidden className="size-4" />
                Talk to us
              </Link>
              <button
                type="button"
                onClick={() => setMenu(true)}
                aria-expanded={menu}
                aria-controls="mobile-menu"
                className="grid size-12 place-items-center rounded-full text-deep outline-hidden hover:bg-white/70 focus-visible:shadow-[var(--focus-ring)] lg:hidden"
              >
                <Menu aria-hidden className="size-6" />
                <span className="sr-only">Open menu</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu ? (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="glass glass-strong fixed inset-0 z-[60] flex flex-col px-6 pb-8 pt-5"
          >
            <div className="flex items-center justify-between">
              <Logo height={30} />
              <button
                type="button"
                onClick={() => setMenu(false)}
                className="grid size-12 place-items-center rounded-full outline-hidden hover:bg-white/70 focus-visible:shadow-[var(--focus-ring)]"
                autoFocus
              >
                <X aria-hidden className="size-6" />
                <span className="sr-only">Close menu</span>
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-8 flex-1">
              <ul className="space-y-1">
                {[{ href: "/", label: "Home" }, ...nav, { href: "/hotels", label: "Hotels" }, { href: "/insurance", label: "Travel insurance" }, { href: "/contact", label: "Contact" }].map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.04 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}>
                    <Link
                      href={n.href}
                      aria-current={active(n.href) ? "page" : undefined}
                      className={cn("flex h-14 items-center text-[1.75rem] font-extrabold tracking-[-0.015em]", active(n.href) ? "text-sky-700" : "text-deep")}
                    >
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="grid gap-3">
              <Link href={signedIn ? "/account" : "/track"} className="flex h-14 items-center justify-center gap-2 rounded-pill bg-white text-lg font-bold text-deep shadow-sm">
                <UserRound aria-hidden className="size-5" />
                {signedIn ? "My enquiries" : "Track an enquiry"}
              </Link>
              <a href={site.phones[0]!.href} className="flex h-14 items-center justify-center gap-2 rounded-pill bg-deep text-lg font-bold text-snow">
                <Phone aria-hidden className="size-5" />
                Call {site.phones[0]!.display}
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
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/visas", label: "Visas", icon: Stamp },
    { href: "/tours", label: "Tours", icon: TreePalm },
    { href: "/flights", label: "More", icon: Compass },
    { href: signedIn ? "/account" : "/account/sign-in", label: "Account", icon: UserRound },
  ];
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("/").slice(0, 2).join("/")));
  const darkBottom = useFooterUnder("bottom");
  // Always on screen: a floating pill over a fixed fade zone. The page reserves
  // the bar's height (body padding, --tabbar-h) and anything scrolling past
  // dissolves into the page colour instead of sliding behind a hard edge.
  return (
    <nav
      aria-label="Quick"
      className={cn(
        "vz-fade-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 flex h-[calc(var(--tabbar-h)+72px)] items-end justify-center px-4 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden",
        darkBottom && "vz-fade-dark",
      )}
    >
      <ul className="glass glass-strong pointer-events-auto flex items-center gap-1 rounded-pill p-1.5 shadow-lg">
        {items.map(({ href, label, icon: Icon }) => {
          const on = isActive(href);
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative flex h-12 min-w-14 flex-col items-center justify-center rounded-pill px-3 text-[0.6875rem] font-bold outline-hidden focus-visible:shadow-[var(--focus-ring)]",
                  on ? "text-snow" : "text-ink-700",
                )}
              >
                {on ? <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-pill bg-deep" transition={{ type: "spring", stiffness: 420, damping: 36 }} /> : null}
                <Icon aria-hidden className="relative size-5" />
                <span className="relative mt-0.5 leading-none">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
