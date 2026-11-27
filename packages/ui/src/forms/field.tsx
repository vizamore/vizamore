"use client";

import type { ReactNode } from "react";
import { AlertCircle } from "../icons";
import { cn } from "../cn";

export type Appearance = "boxed" | "cell";

export const labelClass = "block text-sm font-semibold text-deep";
export const inputBoxClass =
  "w-full h-12 rounded-sm border border-ink-400 bg-white px-4 text-base text-deep outline-hidden transition-[border-color,box-shadow] duration-150 " +
  "placeholder:text-ink-500 hover:border-ink-500 focus:border-sky-500 focus:shadow-[0_0_0_2px_var(--color-sky-500)] " +
  "data-[focused]:border-sky-500 data-[focused]:shadow-[0_0_0_2px_var(--color-sky-500)] " +
  "aria-[invalid=true]:border-error data-[invalid]:border-error disabled:bg-ink-100 disabled:text-ink-500";

/** Trigger styling for popover fields, in both appearances. */
export function triggerClass(appearance: Appearance, invalid?: boolean) {
  return appearance === "cell"
    ? cn(
        "group flex w-full min-h-[64px] items-center gap-3 rounded-md px-3 py-2 text-left outline-hidden transition-colors duration-150",
        "hover:bg-white/55 data-[hovered]:bg-white/55 data-[focus-visible]:shadow-[var(--focus-ring)] data-[pressed]:bg-white/70",
        invalid && "bg-error-bg/80",
      )
    : cn(
        inputBoxClass,
        "flex items-center gap-3 text-left cursor-pointer data-[focus-visible]:border-sky-500 data-[focus-visible]:shadow-[0_0_0_2px_var(--color-sky-500)]",
        invalid && "border-error",
      );
}

/** Round icon chip used by cell fields (after the travel-app reference). */
export function IconChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-coral-50 text-coral-600 shadow-[inset_0_0_0_1px_rgba(253,97,75,0.16)] [&_svg]:size-[18px]", className)}
    >
      {children}
    </span>
  );
}

/**
 * Label + value stack inside a cell trigger. Every cell shares these metrics
 * (13px label, a 28px value row) so labels and values line up across a bar.
 */
export function CellText({ label, value, placeholder, error }: { label: string; value?: ReactNode; placeholder: string; error?: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col leading-tight">
      <span className={cn("text-[0.8125rem] font-semibold", error ? "text-error" : "text-ink-600")}>{label}</span>
      <span className={cn("mt-0.5 block h-7 truncate text-base font-bold leading-7", value ? "text-deep" : "text-ink-500 font-semibold")}>
        {value || placeholder}
      </span>
    </span>
  );
}

export function ErrorText({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-error">
      <AlertCircle aria-hidden className="mt-[2px] size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function HelpText({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-ink-600">
      {children}
    </p>
  );
}

export function Flag({ code, className }: { code: string; className?: string }) {
  const file = code === "schengen" ? "EU" : code.toUpperCase();
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/flags/${file}.svg`}
      alt=""
      width={21}
      height={14}
      loading="lazy"
      className={cn("h-[14px] w-[21px] shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(10,30,43,0.12)]", className)}
    />
  );
}
