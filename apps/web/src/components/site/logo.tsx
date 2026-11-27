import Image from "next/image";
import Link from "next/link";
import { cn } from "@vizamore/ui";

/** Horizontal lockup. `tone="light"` for Deep Sea backgrounds. */
export function Logo({ tone = "dark", className, height = 34 }: { tone?: "dark" | "light"; className?: string; height?: number }) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const src = `${base}${tone === "light" ? "/brand/vizamore-logo-reversed.svg" : "/brand/vizamore-logo-primary.svg"}`;
  return (
    <Link href="/" aria-label="Vizamore home" className={cn("inline-flex shrink-0 rounded-sm outline-hidden focus-visible:shadow-[var(--focus-ring)]", className)}>
      <Image src={src} alt="Vizamore" width={Math.round(height * 3.161)} height={height} priority unoptimized />
    </Link>
  );
}
