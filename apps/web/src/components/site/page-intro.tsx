import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "@vizamore/ui/icons";
import { RevealText, cn } from "@vizamore/ui";

/** Top of every inner page: breadcrumb, big title, lead, optional aside. */
export function PageIntro({
  title,
  lead,
  crumbs = [],
  aside,
  className,
  children,
}: {
  title: ReactNode;
  lead?: ReactNode;
  crumbs?: { href: string; label: string }[];
  aside?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={cn("container-vz pb-12 pt-28 sm:pt-32 lg:pb-16 lg:pt-40", className)}>
      <div className={cn("grid gap-10", aside && "lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-14")}>
        <div>
          {crumbs.length ? (
            <nav aria-label="Breadcrumb" className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-ink-600">
                <li>
                  <Link href="/" className="hover:text-deep">
                    Home
                  </Link>
                </li>
                {crumbs.map((c, i) => (
                  <li key={c.href} className="flex items-center gap-1.5">
                    <ChevronRight aria-hidden className="size-3.5" />
                    {i === crumbs.length - 1 ? (
                      <span aria-current="page" className="text-deep">
                        {c.label}
                      </span>
                    ) : (
                      <Link href={c.href} className="hover:text-deep">
                        {c.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
          <RevealText as="h1" immediate className="text-[clamp(2.4rem,1.4rem+3.6vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.025em]">
            {title}
          </RevealText>
          {lead ? <p className="lead mt-5">{lead}</p> : null}
          {children}
        </div>
        {aside ? <div className="lg:sticky lg:top-28">{aside}</div> : null}
      </div>
    </section>
  );
}
