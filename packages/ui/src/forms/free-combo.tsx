"use client";

import { useId, type ReactNode } from "react";
import { ComboBox, Input, ListBox, ListBoxItem, Popover, useFilter } from "react-aria-components";
import { cn } from "../cn";
import { ErrorText, Flag, IconChip, inputBoxClass, labelClass, type Appearance } from "./field";

export type ComboOption = { id: string; label: string; sublabel?: string; flag?: string };

/**
 * Type-ahead text field: suggestions from `options`, but any text is
 * accepted (an airport or city that isn't listed must never block an enquiry).
 */
export function FreeCombo({
  label,
  placeholder,
  options,
  value,
  onChange,
  icon,
  appearance = "boxed",
  error,
  className,
  limit = 8,
}: {
  label: string;
  placeholder: string;
  options: ComboOption[];
  value: string;
  onChange: (v: string) => void;
  icon?: ReactNode;
  appearance?: Appearance;
  error?: string;
  className?: string;
  limit?: number;
}) {
  const id = useId();
  const { contains } = useFilter({ sensitivity: "base" });
  const q = value.trim();
  const filtered = (q ? options.filter((o) => contains(`${o.label} ${o.sublabel ?? ""}`, q)) : options).slice(0, limit);
  const errorId = error ? `${id}-err` : undefined;

  return (
    <div className={cn("min-w-0", className)}>
      <ComboBox
        allowsCustomValue
        allowsEmptyCollection
        menuTrigger="focus"
        inputValue={value}
        onInputChange={onChange}
        items={filtered}
        aria-label={label}
        isInvalid={!!error}
        className={cn(
          appearance === "cell" &&
            "group flex min-h-[64px] w-full items-center gap-3 rounded-md px-3 py-2 transition-colors duration-150 hover:bg-white/55 has-[input:focus-visible]:bg-white/70 has-[input:focus-visible]:shadow-[var(--focus-ring)]",
          appearance === "cell" && error && "bg-error-bg/80",
        )}
      >
        {appearance === "cell" ? (
          <>
            {icon ? <IconChip>{icon}</IconChip> : null}
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <label htmlFor={`${id}-input`} className={cn("text-[0.8125rem] font-semibold", error ? "text-error" : "text-ink-600")}>
                {label}
              </label>
              <Input
                id={`${id}-input`}
                placeholder={placeholder}
                aria-describedby={errorId}
                className="mt-0.5 w-full min-w-0 bg-transparent text-base font-bold text-deep outline-hidden placeholder:font-semibold placeholder:text-ink-500"
              />
            </span>
          </>
        ) : (
          <>
            <label htmlFor={`${id}-input`} className={cn(labelClass, "mb-1.5")}>
              {label}
            </label>
            <Input id={`${id}-input`} placeholder={placeholder} aria-describedby={errorId} className={inputBoxClass} />
          </>
        )}
        <Popover
          placement="bottom start"
          offset={8}
          className="vz-popover glass glass-strong z-[80] w-[min(380px,92vw)] overflow-hidden rounded-lg p-1.5 outline-hidden data-[empty]:hidden"
        >
          <ListBox data-lenis-prevent className="vz-scroll max-h-80 overflow-y-auto overflow-x-hidden overscroll-contain outline-hidden">
            {(o: ComboOption) => (
              <ListBoxItem
                id={o.id}
                textValue={o.label}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 outline-hidden data-[focused]:bg-sky-50 data-[hovered]:bg-sky-50"
              >
                {o.flag ? <Flag code={o.flag} /> : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{o.label}</span>
                  {o.sublabel ? <span className="block truncate text-sm text-ink-600">{o.sublabel}</span> : null}
                </span>
              </ListBoxItem>
            )}
          </ListBox>
        </Popover>
      </ComboBox>
      <ErrorText id={errorId}>{error}</ErrorText>
    </div>
  );
}
