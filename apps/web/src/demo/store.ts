// Review build only (DEMO=1). An in-browser stand-in for the database: every
// enquiry, account and message lives in this browser's localStorage, so
// reviewers can click through the whole journey on a static host.
import type { LeadStatus, Service } from "@vizamore/core";

export type DemoMessage = {
  id: string;
  author: "CUSTOMER" | "STAFF";
  staffName: string | null;
  body: string;
  createdAt: string;
  attachments: { id: string; fileName: string; mime: string; size: number }[];
};

export type DemoLead = {
  id: string;
  ref: string;
  service: Service;
  summary: string;
  phoneE164: string;
  status: LeadStatus;
  createdAt: string;
  token: string;
  dates: string | null;
  details?: import("@vizamore/core").EnquiryDetails;
  from?: string | null;
  to?: string | null;
};

export type DemoState = {
  leads: DemoLead[];
  customer: { name: string; email: string; nationality: string; phone: string } | null;
  pending: { id: string; name: string; email: string; nationality: string; leadId?: string; purpose: "signup" | "signin" } | null;
  threads: Record<string, DemoMessage[]>;
};

const KEY = "vz-demo-v1";
const empty = (): DemoState => ({ leads: [], customer: null, pending: null, threads: {} });

export function load(): DemoState {
  if (typeof window === "undefined") return empty();
  try {
    return { ...empty(), ...(JSON.parse(localStorage.getItem(KEY) || "{}") as Partial<DemoState>) };
  } catch {
    return empty();
  }
}

export function save(s: DemoState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // private mode: the demo still works for this page view
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const DEMO_CODE = "123456";
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Simulated consultant reply a few seconds after the customer writes. */
export function scheduleReply(threadKey: string, firstName: string | null) {
  window.setTimeout(() => {
    const s = load();
    const list = s.threads[threadKey] ?? [];
    list.push({
      id: uid(),
      author: "STAFF",
      staffName: "Aisha Rahman",
      body: `Thanks${firstName ? `, ${firstName}` : ""}! I've got this and I'll check the details today. (This reply is simulated in the review build.)`,
      createdAt: new Date().toISOString(),
      attachments: [],
    });
    s.threads[threadKey] = list;
    save(s);
  }, 4000);
}
