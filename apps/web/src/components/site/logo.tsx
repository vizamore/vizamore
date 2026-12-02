"use client";

import Image from "next/image";
import Link from "@/components/site/link";
import { cn } from "@vizamore/ui";
import { useTr } from "@/i18n/client";

/** Horizontal lockup. `tone="light"` for Deep Sea backgrounds; the dark tone switches to the reversed logo in dark mode. */
export function Logo({ tone = "dark", className, imgClassName, height = 34 }: { tone?: "dark" | "light"; className?: string; imgClassName?: string; height?: number }) {
  const t = useTr();
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const primary = `${base}/brand/vizamore-logo-primary.svg`;
  const reversed = `${base}/brand/vizamore-logo-reversed.svg`;
  const size = { width: Math.round(height * 3.316), height };
  return (
    <Link href="/" aria-label={t("Vizamore home", "فيزامور، الصفحة الرئيسية")} className={cn("inline-flex shrink-0 rounded-sm outline-hidden focus-visible:shadow-[var(--focus-ring)]", className)}>
      {tone === "light" ? (
        <Image src={reversed} alt="Vizamore" {...size} priority unoptimized className={imgClassName} />
      ) : (
        <>
          <Image src={primary} alt="Vizamore" {...size} priority unoptimized className={cn("dark:hidden", imgClassName)} />
          <Image src={reversed} alt="" aria-hidden {...size} priority unoptimized className={cn("hidden dark:block", imgClassName)} />
        </>
      )}
    </Link>
  );
}
