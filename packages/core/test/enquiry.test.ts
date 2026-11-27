import { describe, expect, it } from "vitest";
import { addDays, enquirySchema, leadScope, nightsBetween, summariseEnquiry, todayInDubai, toE164, SYSTEM_ROLES, formatLeadRef, mailLocalPartError, renderSignature } from "../src";

const day = (n: number) => addDays(todayInDubai(), n);
const phone = { country: "AE", number: "50 123 4567" };

describe("enquiry schemas", () => {
  it("accepts a visa enquiry and normalises the phone to E.164", () => {
    const r = enquirySchema.safeParse({ service: "visa", destination: "schengen", purpose: "tourist", phone });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.phone.e164).toBe("+971501234567");
  });

  it("rejects an unknown visa destination and a bad phone number", () => {
    const r = enquirySchema.safeParse({ service: "visa", destination: "XX", purpose: "tourist", phone: { country: "AE", number: "12" } });
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path.join("."));
    expect(paths).toContain("destination");
    expect(paths.some((p) => p.startsWith("phone"))).toBe(true);
  });

  it("needs at least one tour destination and an end date after the start", () => {
    const r = enquirySchema.safeParse({ service: "tour", destinations: [], dateFrom: day(20), dateTo: day(10), phone });
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path.join("."));
    expect(paths).toContain("destinations");
  });

  it("requires a return date for round-trip flights", () => {
    const base = { service: "flight", tripType: "return", from: "Dubai (DXB)", to: "London (LHR)", departDate: day(5), phone };
    expect(enquirySchema.safeParse(base).success).toBe(false);
    expect(enquirySchema.safeParse({ ...base, returnDate: day(12) }).success).toBe(true);
    expect(enquirySchema.safeParse({ ...base, tripType: "oneway" }).success).toBe(true);
  });

  it("rejects dates in the past", () => {
    const r = enquirySchema.safeParse({ service: "insurance", countries: ["US"], dateFrom: day(-3), dateTo: day(4), phone });
    expect(r.success).toBe(false);
  });

  it("checks hotel nights against the dates", () => {
    const ok = { service: "hotel", location: "Tbilisi", checkIn: day(10), checkOut: day(14), nights: 4, phone };
    expect(enquirySchema.safeParse(ok).success).toBe(true);
    expect(enquirySchema.safeParse({ ...ok, nights: 3 }).success).toBe(false);
    expect(nightsBetween(day(10), day(14))).toBe(4);
  });

  it("summarises enquiries for lists", () => {
    expect(summariseEnquiry({ service: "visa", destination: "GB", purpose: "business" })).toBe("United Kingdom business visa");
    expect(summariseEnquiry({ service: "flight", tripType: "return", from: "Dubai (DXB)", to: "Tokyo (HND)", departDate: day(1), returnDate: day(9) })).toBe("Dubai (DXB) → Tokyo (HND) (return)");
  });
});

describe("phones", () => {
  it("accepts international input regardless of the picked country", () => {
    expect(toE164({ country: "AE", number: "+44 20 7946 0958" })).toBe("+442079460958");
  });
  it("returns null for nonsense", () => {
    expect(toE164({ country: "AE", number: "abc" })).toBeNull();
  });
});

describe("permissions", () => {
  const perms = (key: string) => new Set(SYSTEM_ROLES.find((r) => r.key === key)!.permissions);
  it("gives each role the right lead scope", () => {
    expect(leadScope(perms("superadmin"))).toBe("all");
    expect(leadScope(perms("sales_head"))).toBe("all");
    expect(leadScope(perms("team_lead"))).toBe("team");
    expect(leadScope(perms("sales"))).toBe("own");
    expect(leadScope(perms("hr"))).toBe("none");
    expect(leadScope(perms("marketing"))).toBe("none");
  });
  it("keeps role management with superadmin only", () => {
    expect(perms("admin").has("roles.manage")).toBe(false);
    expect(perms("superadmin").has("roles.manage")).toBe(true);
  });
});

describe("text helpers", () => {
  it("formats lead references", () => {
    expect(formatLeadRef(2026, 42)).toBe("VZ-26-00042");
  });
  it("validates mailbox names", () => {
    expect(mailLocalPartError("aisha.rahman")).toBeNull();
    expect(mailLocalPartError("Aisha")).not.toBeNull();
    expect(mailLocalPartError("postmaster")).not.toBeNull();
    expect(mailLocalPartError("a..b")).not.toBeNull();
  });
  it("escapes values in signatures", () => {
    expect(renderSignature("<b>{name}</b> {title}", { name: "<script>", title: "A & B" })).toBe("<b>&lt;script&gt;</b> A &amp; B");
  });
});
