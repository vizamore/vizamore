"use client";

import { useEffect, useState } from "react";
import { Heart } from "@vizamore/ui/icons";
import { cn } from "@vizamore/ui";
import { useTr } from "@/i18n/client";

const KEY = "vz-saved-tours";

export function readSaved(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function writeSaved(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("vz-saved"));
  } catch {
    // storage blocked: saving is a convenience only
  }
}

export function useSaved() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setSaved(readSaved());
    sync();
    window.addEventListener("vz-saved", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("vz-saved", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return saved;
}

/** Heart on a tour card. Saved tours are kept in this browser only. */
export function SaveButton({ slug, title, className }: { slug: string; title: string; className?: string }) {
  const saved = useSaved();
  const t = useTr();
  const on = saved.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t(`Remove ${title} from saved`, `إزالة ${title} من المحفوظات`) : t(`Save ${title}`, `احفظ ${title}`)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        writeSaved(on ? saved.filter((s) => s !== slug) : [...saved, slug]);
      }}
      className={cn(
        "glass grid size-11 place-items-center rounded-full outline-hidden transition-transform active:scale-90 focus-visible:shadow-[var(--focus-ring)]",
        className,
      )}
    >
      <Heart aria-hidden className={cn("size-5 transition-colors", on ? "text-coral-600" : "text-ink-500")} />
    </button>
  );
}
