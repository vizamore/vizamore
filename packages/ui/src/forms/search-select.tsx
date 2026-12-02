"use client";

import { useId, useMemo, type ReactNode } from "react";
import {
  Autocomplete,
  Button,
  DialogTrigger,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  SearchField,
  useFilter,
  type Selection,
} from "react-aria-components";
import { Check, ChevronDown, Search, X } from "../icons";
import { cn } from "../cn";
import { CellText, ErrorText, Flag, IconChip, labelClass, triggerClass, type Appearance } from "./field";
import { useUiText } from "../ui-text";
import { PickerSurface } from "./picker";

export type SelectOption = {
  /** Value stored in the form. */
  value: string;
  label: string;
  sublabel?: string;
  /** ISO2 or "schengen" to show a flag. */
  flag?: string;
};
export type SelectSection = { id: string; title?: string; options: SelectOption[] };

type BaseProps = {
  label: string;
  placeholder: string;
  sections: SelectSection[];
  icon?: ReactNode;
  appearance?: Appearance;
  error?: string;
  searchPlaceholder?: string;
  className?: string;
  isDisabled?: boolean;
  /** Text shown in the trigger for a value (defaults to the option label). */
  renderValue?: (opts: SelectOption[]) => ReactNode;
};

type SingleProps = BaseProps & { multiple?: false; value: string | null; onChange: (v: string | null) => void; max?: never };
type MultiProps = BaseProps & { multiple: true; value: string[]; onChange: (v: string[]) => void; max?: number };

/** Keys must be unique across sections, so each item key carries its section. */
const keyOf = (section: string, value: string) => `${section}::${value}`;
const valueOfKey = (key: string) => key.slice(key.indexOf("::") + 2);

/**
 * Searchable select with grouped options (for example "Popular" then "All
 * countries"). Single or multiple selection. Opens as a glass popover, or a
 * bottom sheet on phones, with the search box focused.
 */
export function SearchSelect(props: SingleProps | MultiProps) {
  const {
    label, placeholder, sections, icon, appearance = "boxed", error, searchPlaceholder: searchProp, className, isDisabled, renderValue,
  } = props;
  const t = useUiText();
  const searchPlaceholder = searchProp ?? t.search;
  const id = useId();
  const { contains } = useFilter({ sensitivity: "base" });
  const values = props.multiple ? props.value : props.value ? [props.value] : [];

  const byValue = useMemo(() => {
    const m = new Map<string, SelectOption>();
    for (const s of sections) for (const o of s.options) if (!m.has(o.value)) m.set(o.value, o);
    return m;
  }, [sections]);
  const selectedOptions = values.map((v) => byValue.get(v)).filter((o): o is SelectOption => !!o);

  const selectedKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const s of sections) for (const o of s.options) if (values.includes(o.value)) keys.add(keyOf(s.id, o.value));
    return keys;
  }, [sections, values]);

  const display: ReactNode = selectedOptions.length
    ? renderValue
      ? renderValue(selectedOptions)
      : props.multiple
        ? selectedOptions.length <= 2
          ? selectedOptions.map((o) => o.label).join(", ")
          : `${selectedOptions[0]!.label} +${selectedOptions.length - 1}`
        : (
            <span className="inline-flex items-center gap-2">
              {selectedOptions[0]!.flag ? <Flag code={selectedOptions[0]!.flag} /> : null}
              {selectedOptions[0]!.label}
            </span>
          )
    : null;

  function handleSelection(keys: Selection, close: () => void) {
    if (keys === "all") return;
    // The same value can sit in two sections (Popular and All), so work from
    // the keys that changed rather than the raw set.
    const nextKeys = new Set(Array.from(keys, String));
    const added = [...nextKeys].filter((k) => !selectedKeys.has(k)).map(valueOfKey);
    const removed = [...selectedKeys].filter((k) => !nextKeys.has(k)).map(valueOfKey);
    if (props.multiple) {
      const next = values.filter((v) => !removed.includes(v));
      for (const a of added) if (!next.includes(a)) next.push(a);
      props.onChange(props.max ? next.slice(0, props.max) : next);
    } else {
      if (added[0]) props.onChange(added[0]);
      close();
    }
  }

  function remove(v: string) {
    if (props.multiple) props.onChange(props.value.filter((x) => x !== v));
    else props.onChange(null);
  }

  const errorId = error ? `${id}-err` : undefined;

  return (
    <div className={cn("min-w-0", className)}>
      {appearance === "boxed" ? (
        <span id={`${id}-label`} className={cn(labelClass, "mb-1.5")}>
          {label}
        </span>
      ) : null}
      <DialogTrigger>
        <Button
          isDisabled={isDisabled}
          aria-labelledby={appearance === "boxed" ? `${id}-label ${id}-value` : undefined}
          aria-label={appearance === "cell" ? `${label}: ${selectedOptions.map((o) => o.label).join(", ") || placeholder}` : undefined}
          aria-describedby={errorId}
          aria-invalid={error ? true : undefined}
          className={triggerClass(appearance, !!error)}
        >
          {appearance === "cell" ? (
            <>
              {icon ? <IconChip>{icon}</IconChip> : null}
              <CellText label={label} value={display} placeholder={placeholder} error={error} />
              <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-500 transition-transform group-data-[pressed]:rotate-180" />
            </>
          ) : (
            <>
              <span id={`${id}-value`} className={cn("min-w-0 flex-1 truncate", !display && "text-ink-500")}>
                {display || placeholder}
              </span>
              <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-500" />
            </>
          )}
        </Button>
        <PickerSurface title={label}>
          {(close) => (
            <Autocomplete filter={contains}>
              {/* Search and chosen chips stay pinned while the list scrolls under them. */}
              <div className="sticky -top-2 z-10 -mx-1 bg-[color-mix(in_srgb,var(--color-snow)_97%,transparent)] px-1 pb-1 pt-2 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-5 after:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-snow)_97%,transparent),transparent)]">
              <SearchField aria-label={searchPlaceholder} autoFocus className="group relative mx-1 mb-2 mt-1 block">
                <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-500" />
                <Input
                  placeholder={searchPlaceholder}
                  className="h-12 w-full rounded-pill border border-ink-300 bg-white ps-10 pe-10 text-base outline-hidden placeholder:text-ink-500 focus:border-sky-500 focus:shadow-[0_0_0_2px_var(--color-sky-500)] [&::-webkit-search-cancel-button]:hidden"
                />
                <Button className="absolute end-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-600 hover:bg-ink-100 group-data-[empty]:hidden">
                  <X aria-hidden className="size-4" />
                  <span className="sr-only">{t.clearSearch}</span>
                </Button>
              </SearchField>
              {props.multiple && selectedOptions.length ? (
                <div className="vz-scroll mx-1 mb-3 flex max-h-[5.5rem] flex-wrap gap-1.5 overflow-y-auto pb-0.5" aria-label={t.selected}>
                  {selectedOptions.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => remove(o.value)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-pill bg-sky-100 ps-3 pe-2 text-sm font-semibold text-sky-800 hover:bg-sky-200"
                    >
                      {o.flag ? <Flag code={o.flag} className="h-3 w-[18px]" /> : null}
                      {o.label}
                      <X aria-hidden className="size-3.5" />
                      <span className="sr-only">{t.remove}</span>
                    </button>
                  ))}
                </div>
              ) : null}
              </div>
              <ListBox
                aria-label={label}
                selectionMode={props.multiple ? "multiple" : "single"}
                selectedKeys={selectedKeys}
                onSelectionChange={(keys) => handleSelection(keys, close)}
                renderEmptyState={() => <p className="px-3 py-6 text-center text-ink-600">{t.noMatches}</p>}
                className="outline-hidden"
              >
                {sections.map((s) => (
                  <ListBoxSection key={s.id} id={s.id} className="mb-1">
                    {s.title ? (
                      <Header className="px-3 pb-1 pt-2 text-[0.8125rem] font-bold text-ink-600">{s.title}</Header>
                    ) : null}
                    {s.options.map((o) => (
                      <ListBoxItem
                        key={keyOf(s.id, o.value)}
                        id={keyOf(s.id, o.value)}
                        textValue={`${o.label} ${o.sublabel ?? ""}`}
                        className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-base outline-hidden data-[focused]:bg-sky-50 data-[hovered]:bg-sky-50 data-[selected]:font-bold"
                      >
                        {o.flag ? <Flag code={o.flag} /> : null}
                        <span className="min-w-0 flex-1">
                          <span className="block break-words">{o.label}</span>
                          {o.sublabel ? <span className="block truncate text-sm font-normal text-ink-600">{o.sublabel}</span> : null}
                        </span>
                        <Check aria-hidden className="size-4 text-sky-600 opacity-0 group-data-[selected]:opacity-100" />
                      </ListBoxItem>
                    ))}
                  </ListBoxSection>
                ))}
              </ListBox>
              {props.multiple ? (
                <div className="sticky bottom-0 mt-2 flex justify-end bg-gradient-to-t from-snow via-snow/95 to-transparent px-1 pb-1 pt-3">
                  <button
                    type="button"
                    onClick={close}
                    className="inline-flex h-11 items-center rounded-pill bg-sky-600 px-5 font-bold text-snow hover:bg-sky-700"
                  >
                    {t.done}{selectedOptions.length ? ` (${selectedOptions.length})` : ""}
                  </button>
                </div>
              ) : null}
            </Autocomplete>
          )}
        </PickerSurface>
      </DialogTrigger>
      <ErrorText id={errorId}>{error}</ErrorText>
    </div>
  );
}
