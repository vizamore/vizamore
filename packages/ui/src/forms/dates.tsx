"use client";

import { useId, type ReactNode } from "react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DialogTrigger,
  Heading,
  RangeCalendar,
} from "react-aria-components";
import { getLocalTimeZone, parseDate, today, type CalendarDate } from "@internationalized/date";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "../icons";
import { cn } from "../cn";
import { CellText, ErrorText, IconChip, labelClass, triggerClass, type Appearance } from "./field";
import { PickerSurface } from "./picker";
import { useIsPhone } from "../use-media";
import { useUiText } from "../ui-text";

const fmt = (iso: string, months: readonly string[]) => {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return `${d} ${months[m - 1]} ${y}`;
};
const fmtShort = (iso: string, months: readonly string[]) => {
  const [, m, d] = iso.split("-").map(Number) as [number, number, number];
  return `${d} ${months[m - 1]}`;
};
const nights = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

function NavButtons() {
  return (
    <>
      <Button slot="previous" className="grid size-10 place-items-center rounded-full text-ink-700 outline-hidden hover:bg-sky-50 data-[focus-visible]:shadow-[var(--focus-ring)] data-[disabled]:opacity-30">
        <ChevronLeft aria-hidden className="size-5 rtl:-scale-x-100" />
      </Button>
      <Button slot="next" className="grid size-10 place-items-center rounded-full text-ink-700 outline-hidden hover:bg-sky-50 data-[focus-visible]:shadow-[var(--focus-ring)] data-[disabled]:opacity-30">
        <ChevronRight aria-hidden className="size-5 rtl:-scale-x-100" />
      </Button>
    </>
  );
}

function Grid({ offset, range }: { offset?: { months: number }; range: boolean }) {
  return (
    <CalendarGrid offset={offset} weekdayStyle="short" className="border-separate border-spacing-y-1">
      <CalendarGridHeader>
        {(day) => <CalendarHeaderCell className="pb-1 font-data text-xs font-semibold text-ink-600">{day}</CalendarHeaderCell>}
      </CalendarGridHeader>
      <CalendarGridBody>
        {(date) => (
          <CalendarCell
            date={date}
            className={({ isSelected, isSelectionStart, isSelectionEnd, isOutsideMonth, isDisabled, isUnavailable, isFocusVisible }) =>
              cn(
                "relative grid size-10 cursor-pointer place-items-center font-data text-[0.95rem] outline-hidden transition-colors",
                isOutsideMonth && "invisible",
                (isDisabled || isUnavailable) && "cursor-default text-ink-300 line-through decoration-ink-300",
                !isSelected && !isDisabled && "rounded-full hover:bg-sky-50",
                range && isSelected && !isSelectionStart && !isSelectionEnd && "bg-sky-100 text-sky-900",
                range && isSelected && (isSelectionStart || isSelectionEnd) && "bg-sky-600 font-semibold text-snow",
                range && isSelectionStart && "rounded-s-full",
                range && isSelectionEnd && "rounded-e-full",
                !range && isSelected && "rounded-full bg-sky-600 font-semibold text-snow",
                isFocusVisible && "z-10 shadow-[var(--focus-ring)]",
              )
            }
          />
        )}
      </CalendarGridBody>
    </CalendarGrid>
  );
}

type Common = {
  label: string;
  placeholder?: string;
  icon?: ReactNode;
  appearance?: Appearance;
  error?: string;
  className?: string;
  /** Earliest selectable date (ISO). Defaults to today. */
  min?: string;
};

/** Date range picked on a calendar (two months side by side on desktop). */
export function DateRangeField({
  label,
  placeholder: placeholderProp,
  icon = <CalendarDays />,
  appearance = "boxed",
  error,
  className,
  min,
  value,
  onChange,
  showNights = false,
}: Common & {
  value: { from: string; to: string } | null;
  onChange: (v: { from: string; to: string } | null) => void;
  showNights?: boolean;
}) {
  const id = useId();
  const phone = useIsPhone();
  const t = useUiText();
  const placeholder = placeholderProp ?? t.addDates;
  const minDate = min ? parseDate(min) : today(getLocalTimeZone());
  const display = value
    ? `${fmtShort(value.from, t.months)} – ${fmt(value.to, t.months)}${showNights ? ` · ${t.nights(nights(value.from, value.to))}` : ""}`
    : null;
  const errorId = error ? `${id}-err` : undefined;

  return (
    <div className={cn("min-w-0", className)}>
      {appearance === "boxed" ? <span id={`${id}-label`} className={cn(labelClass, "mb-1.5")}>{label}</span> : null}
      <DialogTrigger>
        <Button
          aria-label={`${label}: ${display ?? placeholder}`}
          aria-describedby={errorId}
          className={triggerClass(appearance, !!error)}
        >
          {appearance === "cell" ? (
            <>
              <IconChip>{icon}</IconChip>
              <CellText label={label} value={display} placeholder={placeholder} error={error} />
            </>
          ) : (
            <>
              <CalendarDays aria-hidden className="size-4 shrink-0 text-ink-500" />
              <span className={cn("min-w-0 flex-1 truncate", !display && "text-ink-500")}>{display ?? placeholder}</span>
              <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-500" />
            </>
          )}
        </Button>
        <PickerSurface title={label} width="auto" placement="bottom">
          {(close) => (
            <RangeCalendar
              aria-label={label}
              minValue={minDate}
              visibleDuration={{ months: phone ? 1 : 2 }}
              value={value ? { start: parseDate(value.from), end: parseDate(value.to) } : null}
              onChange={(r) => {
                if (!r) return;
                onChange({ from: (r.start as CalendarDate).toString(), to: (r.end as CalendarDate).toString() });
                close();
              }}
              className="p-2"
            >
              <header className="mb-2 flex items-center justify-between gap-2 px-1">
                <Heading className="text-base font-extrabold" />
                <div className="flex gap-1">
                  <NavButtons />
                </div>
              </header>
              <div className="flex gap-6">
                <Grid range />
                {!phone ? <Grid range offset={{ months: 1 }} /> : null}
              </div>
              <p className="mt-2 px-1 text-sm text-ink-600">{t.pickRange}</p>
            </RangeCalendar>
          )}
        </PickerSurface>
      </DialogTrigger>
      <ErrorText id={errorId}>{error}</ErrorText>
    </div>
  );
}

/** A single date on a calendar. */
export function DateField({
  label,
  placeholder: placeholderProp,
  icon = <CalendarDays />,
  appearance = "boxed",
  error,
  className,
  min,
  value,
  onChange,
}: Common & { value: string | null; onChange: (v: string | null) => void }) {
  const id = useId();
  const t = useUiText();
  const placeholder = placeholderProp ?? t.addDate;
  const minDate = min ? parseDate(min) : today(getLocalTimeZone());
  const display = value ? fmt(value, t.months) : null;
  const errorId = error ? `${id}-err` : undefined;
  return (
    <div className={cn("min-w-0", className)}>
      {appearance === "boxed" ? <span className={cn(labelClass, "mb-1.5")}>{label}</span> : null}
      <DialogTrigger>
        <Button aria-label={`${label}: ${display ?? placeholder}`} aria-describedby={errorId} className={triggerClass(appearance, !!error)}>
          {appearance === "cell" ? (
            <>
              <IconChip>{icon}</IconChip>
              <CellText label={label} value={display} placeholder={placeholder} error={error} />
            </>
          ) : (
            <>
              <CalendarDays aria-hidden className="size-4 shrink-0 text-ink-500" />
              <span className={cn("min-w-0 flex-1 truncate", !display && "text-ink-500")}>{display ?? placeholder}</span>
            </>
          )}
        </Button>
        <PickerSurface title={label} width="auto" placement="bottom">
          {(close) => (
            <Calendar
              aria-label={label}
              minValue={minDate}
              value={value ? parseDate(value) : null}
              onChange={(d) => {
                onChange(d.toString());
                close();
              }}
              className="p-2"
            >
              <header className="mb-2 flex items-center justify-between gap-2 px-1">
                <Heading className="text-base font-extrabold" />
                <div className="flex gap-1">
                  <NavButtons />
                </div>
              </header>
              <Grid range={false} />
            </Calendar>
          )}
        </PickerSurface>
      </DialogTrigger>
      <ErrorText id={errorId}>{error}</ErrorText>
    </div>
  );
}
