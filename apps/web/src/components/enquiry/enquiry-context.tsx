"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { scrollToTarget } from "@vizamore/ui";
import type { Service } from "@vizamore/core";
import type { EnquiryResult } from "@/lib/actions/enquiry";
import { EnquiryFlowDialog } from "./enquiry-flow";
import type { ReceiptRow } from "./receipt";

export type Prefill = Partial<{
  destination: string;
  purpose: "tourist" | "business";
  destinations: string[];
  countries: string[];
  location: string;
  to: string;
}>;

type Ctx = {
  /** Service and prefill requested by a "Start enquiry" button; the hero form listens. */
  request: { service: Service; prefill: Prefill; nonce: number; path: string } | null;
  startEnquiry: (service: Service, prefill?: Prefill) => void;
  /** Opens the confirmation + signup dialog after a successful enquiry. */
  showResult: (r: Extract<EnquiryResult, { ok: true }>, phone: string, rows: ReceiptRow[]) => void;
  packagedCountries: string[];
};

const EnquiryCtx = createContext<Ctx | null>(null);

export function EnquiryProvider({ children, packagedCountries }: { children: ReactNode; packagedCountries: string[] }) {
  const [request, setRequest] = useState<Ctx["request"]>(null);
  const [result, setResult] = useState<{ r: Extract<EnquiryResult, { ok: true }>; phone: string; rows: ReceiptRow[] } | null>(null);

  const startEnquiry = useCallback((service: Service, prefill: Prefill = {}) => {
    // Tagged with the page it came from: a form on another page never picks it up.
    setRequest({ service, prefill, nonce: Date.now(), path: window.location.pathname });
    // Two layouts exist (desktop bar, phone card); scroll to the one on screen.
    const target = Array.from(document.querySelectorAll<HTMLElement>("[data-enquire-anchor]")).find((el) => el.offsetParent !== null);
    if (target) scrollToTarget(target, -140);
    else window.location.href = `/?service=${service}#enquire`;
  }, []);

  // Leaving the page drops any pending request, so the next page starts from its own prefill.
  const pathname = usePathname();
  useEffect(() => setRequest(null), [pathname]);

  const showResult = useCallback((r: Extract<EnquiryResult, { ok: true }>, phone: string, rows: ReceiptRow[]) => setResult({ r, phone, rows }), []);

  const value = useMemo(() => ({ request, startEnquiry, showResult, packagedCountries }), [request, startEnquiry, showResult, packagedCountries]);

  return (
    <EnquiryCtx.Provider value={value}>
      {children}
      <EnquiryFlowDialog result={result?.r ?? null} phone={result?.phone ?? ""} rows={result?.rows ?? []} onClose={() => setResult(null)} />
    </EnquiryCtx.Provider>
  );
}

export function useEnquiry() {
  const ctx = useContext(EnquiryCtx);
  if (!ctx) throw new Error("useEnquiry must be used inside EnquiryProvider");
  return ctx;
}
