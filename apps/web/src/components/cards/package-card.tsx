import Image from "next/image";
import Link from "next/link";
import { MapPin, Moon } from "@vizamore/ui/icons";
import { cn } from "@vizamore/ui";
import { formatAED } from "@vizamore/core";
import { blurProps } from "@/lib/blur";
import { SaveButton } from "./save-button";

export type PackageCardData = {
  slug: string;
  title: string;
  summary: string;
  destinations: string[];
  category: string;
  nights: number;
  days: number;
  priceFrom: number | null;
  currency: string;
  heroImage: string;
  heroBlur: string | null;
};

/**
 * Tour card: photo on top, every detail below it on the card (never on the
 * photo), and a real button at the foot. With `tileOnPhone` it tightens for a
 * two-up grid on small screens: shorter copy, no summary, a compact button.
 */
export function PackageCard({
  p,
  size = "md",
  className,
  priority,
  tileOnPhone = false,
}: {
  p: PackageCardData;
  size?: "md" | "lg";
  className?: string;
  priority?: boolean;
  tileOnPhone?: boolean;
}) {
  const blur = p.heroBlur ? { placeholder: "blur" as const, blurDataURL: p.heroBlur } : blurProps(p.heroImage);
  const price = p.priceFrom ? formatAED(p.priceFrom) : null;
  return (
    <article className={cn("group relative flex h-full flex-col overflow-hidden rounded-xl bg-snow shadow-md transition-shadow duration-300 hover:shadow-lg", className)}>
      <div className={cn("relative overflow-hidden", size === "lg" ? "aspect-[4/3] sm:aspect-[16/11]" : "aspect-[4/3]")}>
        <Image
          src={p.heroImage}
          alt=""
          fill
          sizes={tileOnPhone ? "(min-width: 1024px) 33vw, 50vw" : size === "lg" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          {...blur}
        />
        <SaveButton slug={p.slug} title={p.title} className={cn("absolute right-3 top-3 z-10", tileOnPhone && "max-sm:right-2 max-sm:top-2 max-sm:size-10")} />
      </div>

      <div className={cn("flex flex-1 flex-col p-5", tileOnPhone && "max-sm:p-3")}>
        <p className={cn("font-data text-[0.8125rem] font-semibold text-coral-700", tileOnPhone && "max-sm:hidden")}>{p.category}</p>
        <h3
          className={cn(
            "mt-1 font-extrabold leading-snug text-deep",
            size === "lg" ? "text-2xl sm:text-[1.75rem]" : "text-[1.35rem]",
            tileOnPhone && "max-sm:mt-0 max-sm:text-[1.0625rem]",
          )}
        >
          {p.title}
        </h3>
        <p className={cn("mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-data text-[0.9375rem] font-semibold text-ink-700", tileOnPhone && "max-sm:mt-1 max-sm:text-[0.8125rem]")}>
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden className="size-4 text-sky-600" />
            {tileOnPhone ? <span className="sm:hidden">{p.destinations[0]}</span> : null}
            <span className={cn(tileOnPhone && "max-sm:hidden")}>{p.destinations.join(", ")}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Moon aria-hidden className="size-4 text-sky-600" />
            {p.nights} nights
          </span>
        </p>
        <p className={cn("mt-2 line-clamp-2 text-ink-600", tileOnPhone && "max-sm:hidden")}>{p.summary}</p>

        <div className={cn("mt-auto flex items-center justify-between gap-3 pt-5", tileOnPhone && "max-sm:flex-col max-sm:items-stretch max-sm:gap-2 max-sm:pt-3")}>
          <p className="text-ink-600">
            {price ? (
              <>
                <span className="text-sm">From </span>
                <span className={cn("font-data text-2xl font-semibold text-deep", tileOnPhone && "max-sm:text-lg")}>{price}</span>
              </>
            ) : (
              <span className="font-semibold text-deep">Ask for a quote</span>
            )}
          </p>
          <span
            aria-hidden
            className={cn(
              "inline-flex h-11 shrink-0 items-center justify-center rounded-pill bg-deep px-5 text-[0.95rem] font-bold text-snow transition-colors group-hover:bg-ink-800",
              tileOnPhone && "max-sm:h-10 max-sm:px-3 max-sm:text-sm",
            )}
          >
            View holiday
          </span>
        </div>
      </div>

      {/* One link covers the card (its visible button is part of it); the heart sits above. */}
      <Link href={`/tours/${p.slug}`} className="absolute inset-0 rounded-xl outline-hidden focus-visible:shadow-[var(--focus-ring)]">
        <span className="sr-only">
          {p.title}, {p.nights} nights{price ? `, from ${price}` : ""}
        </span>
      </Link>
    </article>
  );
}
