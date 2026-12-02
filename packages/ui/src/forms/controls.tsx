"use client";

import { useId, useMemo, type ReactNode } from "react";
import {
  Button,
  Checkbox as RACCheckbox,
  DialogTrigger,
  Group,
  Input,
  Label,
  NumberField,
  Switch as RACSwitch,
  TextArea as RACTextArea,
  TextField as RACTextField,
  ToggleButton,
  ToggleButtonGroup,
  Autocomplete,
  SearchField,
  ListBox,
  ListBoxItem,
  Popover,
  Select as RACSelect,
  SelectValue,
  useFilter,
} from "react-aria-components";
import { Check, ChevronDown, Minus, Phone, Plus, Search } from "../icons";
import { COUNTRIES } from "@vizamore/core/data/countries";
import { cn } from "../cn";
import { ErrorText, Flag, HelpText, IconChip, inputBoxClass, labelClass, type Appearance } from "./field";
import { useUiText } from "../ui-text";
import { PickerSurface } from "./picker";
import { LiquidPill } from "../glass/liquid-glass";

// ---------------------------------------------------------------- segmented toggle

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  size = "md",
  tone = "light",
}: {
  label: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  size?: "xs" | "sm" | "md";
  tone?: "light" | "glass";
}) {
  const pillId = `seg-${useId()}`;
  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={(keys) => {
        const k = Array.from(keys)[0];
        if (k) onChange(String(k) as T);
      }}
      className={cn(
        "inline-flex items-center gap-1 rounded-pill",
        size === "xs" ? "p-0.5" : "p-1",
        tone === "glass" ? "bg-white/55 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.7)]" : "bg-ink-100",
        className,
      )}
    >
      {options.map((o) => (
        <ToggleButton
          key={o.value}
          id={o.value}
          className={cn(
            "vz-press relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-pill font-bold text-ink-700 outline-hidden transition-[color,box-shadow] duration-200",
            size === "xs" ? "h-6 px-3 text-sm" : size === "sm" ? "h-9 px-3.5 text-sm" : "h-11 px-4 text-[0.95rem]",
            "hover:text-deep data-[selected]:text-snow",
            "data-[focus-visible]:shadow-[var(--focus-ring)]",
          )}
        >
          {({ isSelected }) => (
            <>
              {isSelected ? <LiquidPill layoutId={pillId} tone="dark" /> : null}
              <span className="relative inline-flex items-center gap-1.5">{o.label}</span>
            </>
          )}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

// ---------------------------------------------------------------- stepper

export function Stepper({
  label,
  value,
  onChange,
  min = 1,
  max = 90,
  unit,
  appearance = "boxed",
  icon,
  error,
  className,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  unit?: (n: number) => string;
  appearance?: Appearance;
  icon?: ReactNode;
  error?: string;
  className?: string;
}) {
  const btn =
    "grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-deep shadow-[inset_0_0_0_1px_rgba(10,30,43,0.12)] outline-hidden transition-colors hover:bg-sky-50 data-[focus-visible]:shadow-[var(--focus-ring)] data-[disabled]:opacity-40";
  // Cell buttons are drawn at 28px; the pseudo-element keeps a 44px tap area.
  const cellBtn =
    "vz-press relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-deep shadow-[inset_0_0_0_1px_rgba(10,30,43,0.14)] outline-hidden transition-colors before:absolute before:-inset-2 hover:bg-sky-50 data-[focus-visible]:shadow-[var(--focus-ring)] data-[disabled]:opacity-40";
  return (
    <div className={cn("min-w-0", className)}>
      <NumberField
        value={value}
        onChange={(v) => onChange(Number.isFinite(v) ? v : min)}
        minValue={min}
        maxValue={max}
        className={cn(appearance === "cell" && "flex min-h-[64px] items-center gap-3 rounded-md px-3 py-2")}
      >
        {appearance === "cell" ? (
          <>
            {icon ? <IconChip>{icon}</IconChip> : null}
            {/* The stepper sits on the 28px value row ( - 3 nights + ), keeping the shared cell metrics. */}
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <Label className="text-[0.8125rem] font-semibold text-ink-600">{label}</Label>
              <Group className="mt-0.5 flex h-7 items-center gap-2">
                <Button slot="decrement" className={cellBtn}>
                  <Minus aria-hidden className="size-3.5" />
                </Button>
                <span className="whitespace-nowrap text-base font-bold leading-7" aria-hidden>
                  {unit ? unit(value) : value}
                </span>
                <Input className="sr-only" />
                <Button slot="increment" className={cellBtn}>
                  <Plus aria-hidden className="size-3.5" />
                </Button>
              </Group>
            </span>
          </>
        ) : (
          <>
            <Label className={cn(labelClass, "mb-1.5")}>{label}</Label>
            <Group className="flex h-12 items-center gap-2">
              <Button slot="decrement" className={btn}>
                <Minus aria-hidden className="size-4" />
              </Button>
              <Input className="h-12 w-16 rounded-sm border border-ink-400 bg-white text-center font-data text-base outline-hidden focus:border-sky-500" />
              <Button slot="increment" className={btn}>
                <Plus aria-hidden className="size-4" />
              </Button>
              {unit ? <span className="text-ink-600">{unit(value).replace(/^\d+\s*/, "")}</span> : null}
            </Group>
          </>
        )}
      </NumberField>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

// ---------------------------------------------------------------- phone

export type PhoneValue = { country: string; number: string };

const POPULAR_DIAL = ["AE", "SA", "QA", "OM", "KW", "BH", "IN", "PK", "PH", "GB", "US"];

export function PhoneField({
  label: labelProp,
  value,
  onChange,
  appearance = "boxed",
  error,
  className,
  help,
}: {
  label?: string;
  value: PhoneValue;
  onChange: (v: PhoneValue) => void;
  appearance?: Appearance;
  error?: string;
  className?: string;
  help?: string;
}) {
  const id = useId();
  const t = useUiText();
  const label = labelProp ?? t.phoneNumber;
  const { contains } = useFilter({ sensitivity: "base" });
  const country = COUNTRIES.find((c) => c.code === value.country) ?? COUNTRIES.find((c) => c.code === "AE")!;
  const items = useMemo(() => {
    const popular = POPULAR_DIAL.map((c) => COUNTRIES.find((x) => x.code === c)!).filter(Boolean);
    const rest = COUNTRIES.filter((c) => !POPULAR_DIAL.includes(c.code));
    return [...popular, ...rest];
  }, []);
  const errorId = error ? `${id}-err` : undefined;
  const helpId = help ? `${id}-help` : undefined;

  const picker = (
    <DialogTrigger>
      <Button
        aria-label={`${t.countryCode}: ${country.name} ${country.dial}`}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-pill px-2.5 font-data text-[0.95rem] font-semibold text-deep outline-hidden transition-colors",
          // In a cell the button sits on the 28px value row; the pseudo-element keeps a 44px tap area.
          appearance === "cell" ? "h-7 before:absolute before:-inset-y-2 before:inset-x-0" : "h-11",
          "hover:bg-white/70 data-[focus-visible]:shadow-[var(--focus-ring)]",
          appearance === "boxed" && "bg-ink-50 hover:bg-ink-100",
        )}
      >
        <Flag code={country.code} />
        <span>{country.dial}</span>
        <ChevronDown aria-hidden className="size-3.5 text-ink-500" />
      </Button>
      <PickerSurface title={t.countryCode}>
        {(close) => (
          <Autocomplete filter={contains}>
            <SearchField aria-label={t.searchCountries} autoFocus className="relative mx-1 mb-2 mt-1 block">
              <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-500" />
              <Input
                placeholder={t.countryOrCode}
                className="h-12 w-full rounded-pill border border-ink-300 bg-white ps-10 pe-4 text-base outline-hidden focus:border-sky-500 focus:shadow-[0_0_0_2px_var(--color-sky-500)] [&::-webkit-search-cancel-button]:hidden"
              />
            </SearchField>
            <ListBox
              aria-label={t.searchCountries}
              selectionMode="single"
              selectedKeys={[value.country]}
              onSelectionChange={(keys) => {
                const k = Array.from(keys as Set<string>)[0];
                if (k) onChange({ ...value, country: String(k) });
                close();
              }}
              items={items}
              className="outline-hidden"
            >
              {(c) => (
                <ListBoxItem
                  id={c.code}
                  textValue={`${c.name} ${c.dial}`}
                  className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 outline-hidden data-[focused]:bg-sky-50 data-[selected]:font-bold"
                >
                  <Flag code={c.code} />
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="font-data text-sm text-ink-600">{c.dial}</span>
                  <Check aria-hidden className="size-4 text-sky-600 opacity-0 group-data-[selected]:opacity-100" />
                </ListBoxItem>
              )}
            </ListBox>
          </Autocomplete>
        )}
      </PickerSurface>
    </DialogTrigger>
  );

  if (appearance === "cell") {
    return (
      <div className={cn("min-w-0", className)}>
        <div
          className={cn(
            "flex min-h-[64px] items-center gap-3 rounded-md px-3 py-2 transition-colors hover:bg-white/55 has-[input:focus-visible]:bg-white/70 has-[input:focus-visible]:shadow-[var(--focus-ring)]",
            error && "bg-error-bg/80",
          )}
        >
          <IconChip>
            <Phone />
          </IconChip>
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <label htmlFor={`${id}-num`} className={cn("text-[0.8125rem] font-semibold", error ? "text-error" : "text-ink-600")}>
              {label}
            </label>
            <span className="-ms-2.5 mt-0.5 flex h-7 items-center">
              {picker}
              <input
                id={`${id}-num`}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="50 123 4567"
                value={value.number}
                onChange={(e) => onChange({ ...value, number: e.target.value })}
                aria-invalid={error ? true : undefined}
                aria-describedby={[errorId, helpId].filter(Boolean).join(" ") || undefined}
                className="h-7 w-full min-w-0 bg-transparent ps-1 font-data text-base font-semibold text-deep outline-hidden placeholder:font-normal placeholder:text-ink-500"
              />
            </span>
          </span>
        </div>
        <ErrorText id={errorId}>{error}</ErrorText>
      </div>
    );
  }

  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={`${id}-num`} className={cn(labelClass, "mb-1.5")}>
        {label}
      </label>
      <div className={cn(inputBoxClass, "flex items-center gap-2 px-1.5 has-[input:focus]:border-sky-500 has-[input:focus]:shadow-[0_0_0_2px_var(--color-sky-500)]", error && "border-error")}>
        {picker}
        <input
          id={`${id}-num`}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="50 123 4567"
          value={value.number}
          onChange={(e) => onChange({ ...value, number: e.target.value })}
          aria-invalid={error ? true : undefined}
          aria-describedby={[errorId, helpId].filter(Boolean).join(" ") || undefined}
          className="h-full w-full min-w-0 bg-transparent font-data text-base outline-hidden placeholder:text-ink-500"
        />
      </div>
      <HelpText id={helpId}>{help}</HelpText>
      <ErrorText id={errorId}>{error}</ErrorText>
    </div>
  );
}

// ---------------------------------------------------------------- text inputs

export function TextField({
  label,
  value,
  onChange,
  error,
  help,
  type = "text",
  placeholder,
  autoComplete,
  inputMode,
  className,
  isRequired,
  name,
  maxLength,
  autoFocus,
  isDisabled,
  appearance = "boxed",
  icon,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  help?: string;
  /** "cell": the enquiry-bar look (icon chip, small label over the value). */
  appearance?: Appearance;
  icon?: ReactNode;
  type?: "text" | "email" | "password" | "url" | "search" | "tel";
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "numeric" | "tel" | "url" | "decimal";
  className?: string;
  isRequired?: boolean;
  name?: string;
  maxLength?: number;
  autoFocus?: boolean;
  isDisabled?: boolean;
}) {
  const id = useId();
  return (
    <RACTextField
      value={value}
      onChange={onChange}
      isInvalid={!!error}
      type={type}
      name={name}
      autoComplete={autoComplete}
      isRequired={isRequired}
      maxLength={maxLength}
      autoFocus={autoFocus}
      isDisabled={isDisabled}
      className={cn("min-w-0", className)}
      aria-describedby={[error ? `${id}-err` : null, help ? `${id}-help` : null].filter(Boolean).join(" ") || undefined}
    >
      {appearance === "cell" ? (
        <div
          className={cn(
            "flex min-h-[64px] items-center gap-3 rounded-md px-3 py-2 transition-colors hover:bg-white/55 has-[input:focus]:bg-white/80 has-[input:focus-visible]:shadow-[var(--focus-ring)]",
            error && "bg-error-bg/80",
          )}
        >
          {icon ? <IconChip>{icon}</IconChip> : null}
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <Label className={cn("text-[0.8125rem] font-semibold", error ? "text-error" : "text-ink-600")}>{label}</Label>
            <Input
              placeholder={placeholder}
              inputMode={inputMode}
              className="mt-0.5 h-7 w-full min-w-0 bg-transparent text-base font-bold text-deep outline-hidden placeholder:font-semibold placeholder:text-ink-500"
            />
          </span>
        </div>
      ) : (
        <>
          <Label className={cn(labelClass, "mb-1.5")}>{label}</Label>
          <Input placeholder={placeholder} inputMode={inputMode} className={inputBoxClass} />
        </>
      )}
      <HelpText id={`${id}-help`}>{help}</HelpText>
      <ErrorText id={`${id}-err`}>{error}</ErrorText>
    </RACTextField>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  error,
  help,
  placeholder,
  rows = 5,
  className,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  help?: string;
  placeholder?: string;
  rows?: number;
  className?: string;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <RACTextField value={value} onChange={onChange} isInvalid={!!error} maxLength={maxLength} className={cn("min-w-0", className)}>
      <Label className={cn(labelClass, "mb-1.5")}>{label}</Label>
      <RACTextArea
        rows={rows}
        placeholder={placeholder}
        aria-describedby={[error ? `${id}-err` : null, help ? `${id}-help` : null].filter(Boolean).join(" ") || undefined}
        className={cn(inputBoxClass, "h-auto py-3 leading-relaxed")}
      />
      <HelpText id={`${id}-help`}>{help}</HelpText>
      <ErrorText id={`${id}-err`}>{error}</ErrorText>
    </RACTextField>
  );
}

export function Checkbox({ children, isSelected, onChange, className }: { children: ReactNode; isSelected: boolean; onChange: (v: boolean) => void; className?: string }) {
  return (
    <RACCheckbox isSelected={isSelected} onChange={onChange} className={cn("group flex cursor-pointer items-start gap-3 text-base", className)}>
      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5px] border-2 border-ink-400 bg-white transition-[background-color,border-color,transform] duration-500 [transition-timing-function:var(--ease-spring)] group-data-[pressed]:scale-[0.86] group-data-[pressed]:duration-100 group-data-[selected]:border-sky-600 group-data-[selected]:bg-sky-600 group-data-[focus-visible]:shadow-[var(--focus-ring)]">
        <Check aria-hidden className="size-3.5 scale-50 text-snow opacity-0 transition-[transform,opacity] duration-500 [transition-timing-function:var(--ease-spring)] group-data-[selected]:scale-100 group-data-[selected]:opacity-100" strokeWidth={3} />
      </span>
      <span>{children}</span>
    </RACCheckbox>
  );
}

export function Switch({ children, isSelected, onChange, className, isDisabled }: { children: ReactNode; isSelected: boolean; onChange: (v: boolean) => void; className?: string; isDisabled?: boolean }) {
  return (
    <RACSwitch isSelected={isSelected} onChange={onChange} isDisabled={isDisabled} className={cn("group flex cursor-pointer items-center gap-3 text-base data-[disabled]:opacity-50", className)}>
      <span className="relative h-7 w-12 shrink-0 rounded-pill bg-ink-300 transition-colors group-data-[selected]:bg-sky-600 group-data-[focus-visible]:shadow-[var(--focus-ring)]">
        <span className="absolute start-1 top-1 h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(10,30,43,0.3)] transition-[transform,width] duration-500 [transition-timing-function:var(--ease-spring)] group-data-[pressed]:w-6 group-data-[selected]:translate-x-5 rtl:group-data-[selected]:-translate-x-5 group-data-[selected]:group-data-[pressed]:translate-x-4 rtl:group-data-[selected]:group-data-[pressed]:-translate-x-4" />
      </span>
      <span>{children}</span>
    </RACSwitch>
  );
}

/** Empty-string values (e.g. "All countries") need a real key inside RAC. */
const EMPTY_KEY = "__vz_empty__";

/**
 * Themed select: a rounded pill trigger and a rounded snow popover list with
 * a check on the chosen row, in place of the browser's native dropdown. Same
 * props as the native version it replaced, so every call site keeps working.
 */
export function NativeSelect({
  label,
  value,
  onChange,
  options,
  className,
  error,
  help,
  name,
  hideLabel = false,
  isDisabled,
  size = "md",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
  error?: string;
  help?: string;
  name?: string;
  /** Keep the label for screen readers only (compact toolbars). */
  hideLabel?: boolean;
  isDisabled?: boolean;
  size?: "sm" | "md";
}) {
  const id = useId();
  const toKey = (v: string) => (v === "" ? EMPTY_KEY : v);
  const errId = id + "-err";
  const helpId = id + "-help";
  return (
    <RACSelect
      selectedKey={toKey(value)}
      onSelectionChange={(k) => {
        if (k == null) return;
        onChange(k === EMPTY_KEY ? "" : String(k));
      }}
      isDisabled={isDisabled}
      isInvalid={!!error}
      name={name}
      aria-label={hideLabel ? label : undefined}
      aria-describedby={[error ? errId : null, help ? helpId : null].filter(Boolean).join(" ") || undefined}
      className={cn("group min-w-0", className)}
    >
      {hideLabel ? null : <Label className={cn(labelClass, "mb-1.5")}>{label}</Label>}
      <Button
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-pill border border-ink-300 bg-white ps-4 pe-3 text-start font-semibold text-deep outline-hidden transition-[border-color,box-shadow,background-color] duration-150",
          "hover:border-sky-400 data-[pressed]:border-sky-500 data-[focus-visible]:border-sky-500 data-[focus-visible]:shadow-[var(--focus-ring)]",
          "group-data-[open]:border-sky-500 group-data-[invalid]:border-error data-[disabled]:cursor-default data-[disabled]:bg-ink-100 data-[disabled]:text-ink-500",
          size === "sm" ? "h-10 text-sm" : "h-12 text-base",
        )}
      >
        {/* Only the chosen text: the option rows carry a check icon that must not render here. */}
        <SelectValue className="min-w-0 flex-1 truncate data-[placeholder]:font-normal data-[placeholder]:text-ink-500">
          {({ selectedText, defaultChildren }) => selectedText || defaultChildren}
        </SelectValue>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-500 transition-transform duration-200 group-data-[open]:rotate-180" />
      </Button>
      <Popover
        offset={6}
        data-lenis-prevent
        className="vz-popover vz-scroll z-[80] max-h-[min(360px,60dvh)] min-w-[var(--trigger-width)] max-w-[calc(100vw-16px)] overflow-y-auto overflow-x-hidden overscroll-contain rounded-lg border border-white/80 bg-snow/95 p-1.5 shadow-xl outline-hidden backdrop-blur-xl"
      >
        <ListBox className="outline-hidden">
          {options.map((o) => (
            <ListBoxItem
              key={toKey(o.value)}
              id={toKey(o.value)}
              textValue={o.label}
              className="group/opt flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-[0.95rem] text-deep outline-hidden data-[focused]:bg-sky-50 data-[selected]:font-bold data-[selected]:text-sky-800"
            >
              <span className="min-w-0 truncate">{o.label}</span>
              <Check aria-hidden className="size-4 shrink-0 text-sky-600 opacity-0 group-data-[selected]/opt:opacity-100" />
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
      <HelpText id={helpId}>{help}</HelpText>
      <ErrorText id={errId}>{error}</ErrorText>
    </RACSelect>
  );
}

/** Same component under its plain name. */
export { NativeSelect as Select };
