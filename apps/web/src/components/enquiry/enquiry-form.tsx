"use client";

import { useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BedDouble,
  Briefcase,

  Luggage,
  MapPin,
  Moon,
  PlaneLanding,
  PlaneTakeoff,
  ShieldCheck,
  Stamp,
  TreePalm,
} from "@vizamore/ui/icons";
import {
  Button,
  Checkbox,
  DateField,
  DateRangeField,
  FreeCombo,
  IconChip,
  PhoneField,
  SearchSelect,
  Segmented,
  Stepper,
  cn,
  useToast,
  type PhoneValue,
} from "@vizamore/ui";
import { addDays, enquirySchema, formatPhone, nightsBetween, toE164, type Service, type ServiceGroupId } from "@vizamore/core";
import { submitEnquiry } from "@/lib/actions/enquiry";
import {
  airportOptions,
  cityOptions,
  insuranceSections,
  tourDestinationSections,
  visaDestinationSections,
} from "@/lib/options";
import { useEnquiry, type Prefill } from "./enquiry-context";
import { receiptRows } from "./receipt";

type Range = { from: string; to: string } | null;

type State = {
  visa: { destination: string | null; purpose: "tourist" | "business" };
  tour: { destinations: string[]; dates: Range };
  flight: { tripType: "oneway" | "return"; from: string; to: string; date: string | null; dates: Range };
  hotel: { location: string; dates: Range; nights: number };
  insurance: { countries: string[]; dates: Range };
  phone: PhoneValue;
};

const initialState = (prefill?: Prefill): State => ({
  visa: { destination: prefill?.destination ?? null, purpose: prefill?.purpose ?? "tourist" },
  tour: { destinations: prefill?.destinations ?? [], dates: null },
  flight: { tripType: "return", from: "Dubai (DXB)", to: prefill?.to ?? "", date: null, dates: null },
  hotel: { location: prefill?.location ?? "", dates: null, nights: 3 },
  insurance: { countries: prefill?.countries ?? [], dates: null },
  phone: { country: "AE", number: "" },
});

const GROUPS: { id: ServiceGroupId; label: string; icon: ReactNode; first: Service }[] = [
  { id: "visas", label: "Visas", icon: <Stamp />, first: "visa" },
  { id: "tours", label: "Tours", icon: <TreePalm />, first: "tour" },
  { id: "others", label: "Others", icon: <Luggage />, first: "flight" },
];
const OTHERS: { value: Service; label: string }[] = [
  { value: "flight", label: "Flights" },
  { value: "hotel", label: "Hotels" },
  { value: "insurance", label: "Insurance" },
];
const groupOf = (s: Service): ServiceGroupId => (s === "visa" ? "visas" : s === "tour" ? "tours" : "others");

function buildPayload(service: Service, s: State) {
  const phone = { country: s.phone.country, number: s.phone.number };
  switch (service) {
    case "visa":
      return { service, destination: s.visa.destination ?? "", purpose: s.visa.purpose, phone };
    case "tour":
      return { service, destinations: s.tour.destinations, dateFrom: s.tour.dates?.from ?? "", dateTo: s.tour.dates?.to ?? "", phone };
    case "flight":
      return s.flight.tripType === "return"
        ? { service, tripType: "return", from: s.flight.from, to: s.flight.to, departDate: s.flight.dates?.from ?? "", returnDate: s.flight.dates?.to ?? "", phone }
        : { service, tripType: "oneway", from: s.flight.from, to: s.flight.to, departDate: s.flight.date ?? "", phone };
    case "hotel":
      return { service, location: s.hotel.location, checkIn: s.hotel.dates?.from ?? "", checkOut: s.hotel.dates?.to ?? "", nights: s.hotel.nights, phone };
    case "insurance":
      return { service, countries: s.insurance.countries, dateFrom: s.insurance.dates?.from ?? "", dateTo: s.insurance.dates?.to ?? "", phone };
  }
}

/** Map schema paths onto the field that shows the message. */
function fieldErrors(raw: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    const key =
      k === "dateFrom" || k === "dateTo" || k === "checkIn" || k === "checkOut" ? "dates"
        : k === "departDate" || k === "returnDate" ? "flightDates"
          : k.startsWith("phone") ? "phone"
            : k.split(".")[0]!;
    out[key] ??= v;
  }
  return out;
}

export function EnquiryForm({
  variant,
  source,
  initialService = "visa",
  lockService,
  packageSlug,
  prefill,
  listenToRequests = false,
  heading,
  className,
}: {
  /** "bar": the desktop hero bar. "stack": a stacked card (phones, side panels). */
  variant: "bar" | "stack";
  source: string;
  initialService?: Service;
  /** Hide the category switch and keep this service. */
  lockService?: Service;
  packageSlug?: string;
  prefill?: Prefill;
  /** Follow "Start enquiry" buttons elsewhere on the page. */
  listenToRequests?: boolean;
  heading?: ReactNode;
  className?: string;
}) {
  const { request, showResult, packagedCountries } = useEnquiry();
  const toast = useToast();
  const [service, setService] = useState<Service>(lockService ?? initialService);
  const [state, setState] = useState<State>(() => initialState(prefill));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const startedAt = useRef(Date.now());
  const [website, setWebsite] = useState("");

  useEffect(() => {
    if (!listenToRequests || !request) return;
    setService(request.service);
    setErrors({});
    setState((s) => {
      const p = request.prefill;
      return {
        ...s,
        visa: { ...s.visa, destination: p.destination ?? s.visa.destination, purpose: p.purpose ?? s.visa.purpose },
        tour: { ...s.tour, destinations: p.destinations ?? s.tour.destinations },
        insurance: { ...s.insurance, countries: p.countries ?? s.insurance.countries },
        hotel: { ...s.hotel, location: p.location ?? s.hotel.location },
        flight: { ...s.flight, to: p.to ?? s.flight.to },
      };
    });
  }, [request, listenToRequests]);

  const group = groupOf(service);
  const tourSections = useMemo(() => tourDestinationSections(packagedCountries), [packagedCountries]);
  const set = <K extends keyof State>(k: K, v: Partial<State[K]>) => {
    setState((s) => ({ ...s, [k]: { ...(s[k] as object), ...v } }));
    setErrors({});
  };

  function submit() {
    const payload = buildPayload(service, state);
    const check = enquirySchema.safeParse(payload);
    if (!check.success) {
      const raw: Record<string, string> = {};
      for (const i of check.error.issues) raw[i.path.join(".")] ??= i.message;
      setErrors(fieldErrors(raw));
      return;
    }
    startTransition(async () => {
      const res = await submitEnquiry(payload, { source, packageSlug, website, startedAt: startedAt.current });
      if (!res.ok) {
        if (res.errors) setErrors(fieldErrors(res.errors));
        if (res.message) toast({ tone: "error", message: res.message });
        return;
      }
      const e164 = toE164(state.phone);
      showResult(res, e164 ? formatPhone(e164) : state.phone.number, receiptRows(payload as Parameters<typeof receiptRows>[0]));
      setState((s) => ({ ...initialState(), phone: s.phone }));
      startedAt.current = Date.now();
    });
  }

  const cell = "cell" as const;
  const hotelSetDates = (r: Range) => set("hotel", { dates: r, nights: r ? Math.max(1, nightsBetween(r.from, r.to)) : state.hotel.nights });
  const hotelSetNights = (n: number) =>
    set("hotel", { nights: n, dates: state.hotel.dates ? { from: state.hotel.dates.from, to: addDays(state.hotel.dates.from, n) } : null });

  // Phones: a small "Return" checkbox beside the dates replaces the trip-type switch.
  const withReturnToggle = (dates: ReactNode) =>
    variant === "stack" ? (
      <div key="fdates-row" className="flex items-center gap-1">
        <div className="min-w-0 flex-1">{dates}</div>
        <Checkbox
          isSelected={state.flight.tripType === "return"}
          onChange={(on) => set("flight", { tripType: on ? "return" : "oneway" })}
          className="shrink-0 items-center gap-2 py-3 pr-2 text-sm font-semibold text-ink-700 [&>span:first-child]:mt-0"
        >
          Return
        </Checkbox>
      </div>
    ) : (
      dates
    );

  // ---------------------------------------------------------------- fields per service
  const fields: ReactNode[] = (() => {
    switch (service) {
      case "visa":
        return [
          <SearchSelect
            key="dest"
            appearance={cell}
            label="Destination"
            placeholder="Where are you going?"
            icon={<MapPin />}
            sections={visaDestinationSections}
            searchPlaceholder="Search countries"
            value={state.visa.destination}
            onChange={(v) => set("visa", { destination: v })}
            error={errors.destination}
          />,
          <div key="purpose" className="flex min-h-[64px] items-center gap-3 rounded-md px-3 py-2">
            <IconChip>
              <Briefcase />
            </IconChip>
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <span id="purpose-label" className="text-[0.8125rem] font-semibold text-ink-600">
                Purpose
              </span>
              <Segmented
                label="Purpose of travel"
                size="xs"
                tone="glass"
                className="mt-0.5 self-start"
                options={[
                  { value: "tourist", label: "Tourist" },
                  { value: "business", label: "Business" },
                ]}
                value={state.visa.purpose}
                onChange={(v) => set("visa", { purpose: v })}
              />
            </div>
          </div>,
        ];
      case "tour":
        return [
          <SearchSelect
            key="dests"
            multiple
            max={10}
            appearance={cell}
            label="Destinations"
            placeholder="Pick one or more"
            icon={<MapPin />}
            sections={tourSections}
            searchPlaceholder="Search countries"
            value={state.tour.destinations}
            onChange={(v) => set("tour", { destinations: v })}
            error={errors.destinations}
          />,
          <DateRangeField
            key="dates"
            appearance={cell}
            label="Travel dates"
            placeholder="From – till"
            value={state.tour.dates}
            onChange={(r) => set("tour", { dates: r })}
            error={errors.dates}
          />,
        ];
      case "flight":
        return [
          <FreeCombo
            key="from"
            appearance={cell}
            label="From"
            placeholder="City or airport"
            icon={<PlaneTakeoff />}
            options={airportOptions}
            value={state.flight.from}
            onChange={(v) => set("flight", { from: v })}
            error={errors.from}
          />,
          <FreeCombo
            key="to"
            appearance={cell}
            label="To"
            placeholder="City or airport"
            icon={<PlaneLanding />}
            options={airportOptions}
            value={state.flight.to}
            onChange={(v) => set("flight", { to: v })}
            error={errors.to}
          />,
          withReturnToggle(state.flight.tripType === "return" ? (
            <DateRangeField
              key="fdates"
              appearance={cell}
              label="Depart – return"
              placeholder="Pick dates"
              value={state.flight.dates}
              onChange={(r) => set("flight", { dates: r })}
              error={errors.flightDates}
            />
          ) : (
            <DateField
              key="fdate"
              appearance={cell}
              label="Depart"
              placeholder="Pick a date"
              value={state.flight.date}
              onChange={(d) => set("flight", { date: d })}
              error={errors.flightDates}
            />
          )),
        ];
      case "hotel":
        return [
          <FreeCombo
            key="loc"
            appearance={cell}
            label="Location"
            placeholder="City or area"
            icon={<BedDouble />}
            options={cityOptions}
            value={state.hotel.location}
            onChange={(v) => set("hotel", { location: v })}
            error={errors.location}
          />,
          <DateRangeField
            key="hdates"
            appearance={cell}
            label="Check-in – check-out"
            placeholder="Pick dates"
            value={state.hotel.dates}
            onChange={hotelSetDates}
            error={errors.dates}
          />,
          <Stepper
            key="nights"
            appearance={cell}
            label="Duration"
            icon={<Moon />}
            value={state.hotel.nights}
            onChange={hotelSetNights}
            min={1}
            max={90}
            unit={(n) => `${n} night${n === 1 ? "" : "s"}`}
            error={errors.nights}
          />,
        ];
      case "insurance":
        return [
          <SearchSelect
            key="countries"
            multiple
            max={20}
            appearance={cell}
            label="Countries"
            placeholder="Where will you travel?"
            icon={<ShieldCheck />}
            sections={insuranceSections}
            searchPlaceholder="Search countries"
            value={state.insurance.countries}
            onChange={(v) => set("insurance", { countries: v })}
            error={errors.countries}
          />,
          <DateRangeField
            key="idates"
            appearance={cell}
            label="Cover dates"
            placeholder="From – till"
            value={state.insurance.dates}
            onChange={(r) => set("insurance", { dates: r })}
            error={errors.dates}
          />,
        ];
    }
  })();

  const phoneField = (
    <PhoneField key="phone" appearance={cell} value={state.phone} onChange={(v) => { setState((s) => ({ ...s, phone: v })); setErrors({}); }} error={errors.phone} />
  );

  const honeypot = (
    <div aria-hidden className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </label>
    </div>
  );

  const submitButton = (
    <Button
      variant="accent"
      size="lg"
      isPending={pending}
      onPress={submit}
      className={cn(variant === "bar" ? "h-16 shrink-0 self-center rounded-lg px-7" : "mt-2 w-full")}
    >
      Get info
    </Button>
  );

  const othersSwitch = group === "others" && !lockService ? (
    <Segmented
      label="Which service"
      size="sm"
      tone="glass"
      options={OTHERS}
      value={service}
      onChange={(v) => { setService(v); setErrors({}); }}
    />
  ) : null;

  const tripSwitch = service === "flight" && variant === "bar" ? (
    <Segmented
      label="Trip type"
      size="sm"
      tone="glass"
      options={[
        { value: "return", label: "Round trip" },
        { value: "oneway", label: "One way" },
      ]}
      value={state.flight.tripType}
      onChange={(v) => set("flight", { tripType: v })}
    />
  ) : null;

  // ---------------------------------------------------------------- desktop bar
  if (variant === "bar") {
    return (
      <div data-enquire-anchor={listenToRequests ? "" : undefined} className={cn("relative scroll-mt-32", className)}>
        {honeypot}
        <div className="mb-2 flex flex-wrap items-center gap-2 pl-2">
          {!lockService ? (
            <div role="tablist" aria-label="What do you need?" className="glass glass-strong inline-flex rounded-pill p-1">
              {GROUPS.map((g) => (
                <button
                  key={g.id}
                  role="tab"
                  type="button"
                  aria-selected={group === g.id}
                  onClick={() => { setService(g.first); setErrors({}); }}
                  className={cn(
                    "relative inline-flex h-11 items-center gap-2 rounded-pill px-5 text-[0.95rem] font-bold outline-hidden transition-colors focus-visible:shadow-[var(--focus-ring)] [&_svg]:size-[18px]",
                    group === g.id ? "text-snow" : "text-ink-700 hover:text-deep",
                  )}
                >
                  {group === g.id ? (
                    <motion.span layoutId="enquiry-tab" className="absolute inset-0 rounded-pill bg-deep" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
                  ) : null}
                  <span className="relative inline-flex items-center gap-2">
                    {g.icon}
                    {g.label}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
          {othersSwitch ? <div className="glass glass-strong rounded-pill p-0.5">{othersSwitch}</div> : null}
          {tripSwitch ? <div className="glass glass-strong rounded-pill p-0.5">{tripSwitch}</div> : null}
        </div>
        <div role="tabpanel" aria-label="Enquiry details" className="glass glass-strong flex items-stretch gap-2 rounded-xl p-2 pl-3">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={service}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex min-w-0 flex-1 items-stretch divide-x divide-ink-200/80"
            >
              {[...fields, phoneField].map((f, i) => (
                <div key={i} className="min-w-0 flex-1 px-1 first:pl-0 last:min-w-[248px] last:flex-[1.25]">
                  {f}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
          {submitButton}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- stacked card
  return (
    <div data-enquire-anchor={listenToRequests ? "" : undefined} className={cn("glass glass-strong relative scroll-mt-28 rounded-xl p-4 sm:p-6", className)}>
      {honeypot}
      {heading}
      {!lockService ? (
        <div role="tablist" aria-label="What do you need?" className="grid grid-cols-3 gap-2.5">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              role="tab"
              type="button"
              aria-selected={group === g.id}
              onClick={() => { setService(g.first); setErrors({}); }}
              className={cn(
                "flex aspect-[1.15] flex-col items-center justify-center gap-2 rounded-lg text-[0.95rem] font-bold outline-hidden transition-[background-color,box-shadow,color] duration-200 focus-visible:shadow-[var(--focus-ring)] [&_svg]:size-6",
                group === g.id ? "bg-white text-deep shadow-[inset_0_0_0_2px_var(--color-deep)]" : "bg-white/55 text-ink-700 hover:bg-white/80",
              )}
            >
              {g.icon}
              {g.label}
            </button>
          ))}
        </div>
      ) : null}
      {othersSwitch || tripSwitch ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {othersSwitch}
          {tripSwitch}
        </div>
      ) : null}
      <div className="mt-3 divide-y divide-ink-200/80" role="tabpanel" aria-label="Enquiry details">
        {[...fields, phoneField].map((f, i) => (
          <div key={`${service}-${i}`} className="py-1">
            {f}
          </div>
        ))}
      </div>
      {submitButton}
      <p className="mt-3 text-center text-sm text-ink-600">A consultant calls you back on this number.</p>
    </div>
  );
}

