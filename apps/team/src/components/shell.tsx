"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Briefcase, Home, IdCard, Inbox, KeyRound, List, LogOut, Mail, Menu, TreePalm, Shield, SlidersHorizontal, SquareArrowUpRight, Users, X,
} from "lucide-react";
import { BlobField, cn } from "@vizamore/ui";
import { initials } from "@vizamore/core/text";
import { logout } from "@/lib/actions/session";
import type { NavGroup } from "@/lib/nav";

const ICONS: Record<string, typeof Home> = {
  home: Home, inbox: Inbox, users: Users, palm: TreePalm, briefcase: Briefcase, id: IdCard, mail: Mail, shield: Shield, sliders: SlidersHorizontal, list: List,
};

type Me = { name: string; email: string; roleName: string | null; mailbox: string | null };

function Sidebar({ nav, me, onNavigate }: { nav: NavGroup[]; me: Me; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  // "/settings" shouldn't light up on "/settings/roles"
  const isActive = (href: string) => (href === "/settings" ? pathname === "/settings" : active(href));
  const webmail = process.env.NEXT_PUBLIC_WEBMAIL_URL || "https://mail.vizamore.com";
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <Image src="/brand/vizamore-logo-primary.svg" alt="Vizamore" width={149} height={46} unoptimized priority />
        <span className="rounded-sm bg-deep px-1.5 py-0.5 font-data text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-snow">Team</span>
      </div>
      <nav aria-label="Portal" className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 pb-2">
        {nav.map((g, gi) => (
          <div key={gi}>
            {g.label ? <p className="px-3 pb-1.5 text-[0.8125rem] font-bold text-ink-500">{g.label}</p> : null}
            <ul className="space-y-0.5">
              {g.items.map((i) => {
                const Icon = ICONS[i.icon] ?? Home;
                const on = isActive(i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      onClick={onNavigate}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "relative flex h-11 items-center gap-3 rounded-md px-3 font-bold outline-hidden transition-colors focus-visible:shadow-[var(--focus-ring)]",
                        on ? "text-snow" : "text-ink-700 hover:bg-white/70 hover:text-deep",
                      )}
                    >
                      {on ? <motion.span layoutId="side-pill" className="absolute inset-0 rounded-md bg-deep" transition={{ type: "spring", stiffness: 420, damping: 38 }} /> : null}
                      <Icon aria-hidden className="relative size-[18px]" />
                      <span className="relative">{i.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {me.mailbox ? (
          <a href={webmail} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center gap-3 rounded-md px-3 font-bold text-ink-700 hover:bg-white/70 hover:text-deep">
            <SquareArrowUpRight aria-hidden className="size-[18px]" /> Webmail
          </a>
        ) : null}
      </nav>
      <div className="border-t border-white/60 p-3">
        <Link href="/account" onClick={onNavigate} className="flex items-center gap-3 rounded-md p-2 hover:bg-white/70">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sky-600 font-bold text-snow">{initials(me.name)}</span>
          <span className="min-w-0">
            <span className="block truncate font-bold">{me.name}</span>
            <span className="block truncate text-sm text-ink-600">{me.roleName ?? "No role"}</span>
          </span>
          <KeyRound aria-hidden className="ml-auto size-4 text-ink-500" />
        </Link>
        <form action={logout}>
          <button type="submit" className="mt-1 flex h-11 w-full items-center gap-3 rounded-md px-3 font-bold text-ink-700 hover:bg-white/70">
            <LogOut aria-hidden className="size-[18px]" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

export function Shell({ nav, me, children }: { nav: NavGroup[]; me: Me; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="relative min-h-dvh">
      <BlobField fixed />
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-pill focus:bg-deep focus:px-4 focus:py-2 focus:text-snow">
        Skip to content
      </a>
      <aside className="glass glass-strong fixed inset-y-3 left-3 z-30 hidden w-[264px] rounded-xl lg:block">
        <Sidebar nav={nav} me={me} />
      </aside>

      <header className="glass glass-strong sticky top-0 z-30 flex h-16 items-center justify-between px-4 lg:hidden">
        <Image src="/brand/vizamore-logo-primary.svg" alt="Vizamore" width={130} height={40} unoptimized />
        <button type="button" onClick={() => setOpen(true)} className="grid size-11 place-items-center rounded-full hover:bg-white/70" aria-label="Open menu">
          <Menu aria-hidden className="size-6" />
        </button>
      </header>
      <AnimatePresence>
        {open ? (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-deep/40" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="glass glass-strong absolute inset-y-0 left-0 w-[290px] max-w-[85vw] rounded-r-xl"
            >
              <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-4 grid size-10 place-items-center rounded-full hover:bg-white/70" aria-label="Close menu">
                <X aria-hidden className="size-5" />
              </button>
              <Sidebar nav={nav} me={me} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <main id="content" className="relative px-4 pb-16 pt-6 sm:px-6 lg:ml-[280px] lg:px-8 lg:pt-8">
        <div className="mx-auto max-w-[1400px]">{children}</div>
      </main>
    </div>
  );
}
