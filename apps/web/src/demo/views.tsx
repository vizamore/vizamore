"use client";

// Review build only: the account and tracking pages rendered in the browser
// from the demo store, since a static host has no session or database.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Info } from "@vizamore/ui/icons";
import { buttonClass } from "@vizamore/ui";
import { EnquiryBoard, type BoardLead } from "@/components/account/enquiry-board";
import { LiveUpdatesPrompt } from "@/components/account/live-updates";
import { CustomerConversation } from "@/components/conversation/customer-conversation";
import { DEMO_CODE, load, type DemoLead, type DemoState } from "./store";

function toBoard(l: DemoLead, s: DemoState): BoardLead {
  return {
    id: l.id,
    ref: l.ref,
    service: l.service,
    summary: l.summary,
    dates: l.dates,
    status: l.status,
    consultant: "Aisha",
    createdAt: l.createdAt,
    updatedAt: l.createdAt,
    events: [{ id: `${l.id}-c`, type: "CREATED", body: null, data: null, by: null, at: l.createdAt }],
    messages: s.threads[`lead:${l.id}`] ?? [],
  };
}

function useDemo() {
  const [s, setS] = useState<DemoState | null>(null);
  useEffect(() => setS(load()), []);
  return s;
}

export function DemoAccount() {
  const s = useDemo();
  if (!s) return <section className="container-vz min-h-[60vh] pt-40" />;
  if (!s.customer) {
    return (
      <section className="container-vz pb-28 pt-32 lg:pt-40">
        <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04]">Your account</h1>
        <p className="lead mt-3">You&apos;re not signed in on this browser. Send an enquiry and create an account in the next step, or sign in with any email (the code is {DEMO_CODE}).</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/account/sign-in" className={buttonClass("primary", "lg")}>
            Sign in
          </Link>
          <Link href="/" className={buttonClass("secondary", "lg")}>
            Get info on a trip
          </Link>
        </div>
      </section>
    );
  }
  const first = s.customer.name.split(" ")[0];
  return (
    <section className="container-vz pb-28 pt-28 sm:pt-32 lg:pt-36">
      <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">Hi {first}</h1>
      <p className="lead mt-3">{s.leads.length ? `You have ${s.leads.length} open ${s.leads.length === 1 ? "enquiry" : "enquiries"}.` : "Your enquiries will show up here."}</p>
      <div className="mt-8 lg:hidden">
        <LiveUpdatesPrompt />
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>{s.leads.length ? <EnquiryBoard leads={s.leads.map((l) => toBoard(l, s))} /> : <p className="text-ink-700">No enquiries from this browser yet.</p>}</div>
        <aside id="messages" className="glass glass-strong h-fit rounded-xl p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">Messages and documents</h2>
          <p className="mt-1 text-ink-700">For anything not tied to one enquiry.</p>
          <CustomerConversation scope={{ kind: "profile" }} initial={s.threads.profile ?? []} label="Messages with Vizamore" emptyText="Nothing here yet. Write to us and a (simulated) consultant replies." className="mt-5" />
        </aside>
      </div>
    </section>
  );
}

export function DemoTrack() {
  const s = useDemo();
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => setToken(new URLSearchParams(window.location.search).get("t")), []);
  if (!s) return <section className="container-vz min-h-[60vh] pt-40" />;
  const lead = s.leads.find((l) => l.token === token) ?? s.leads[0];
  if (!lead) {
    return (
      <section className="container-vz pb-28 pt-32 lg:pt-40">
        <h1 className="text-[clamp(2rem,1.3rem+2.6vw,3.4rem)] font-extrabold">No enquiry here yet</h1>
        <p className="lead mt-3">Send an enquiry from the home page, then track it with its reference and phone number.</p>
      </section>
    );
  }
  return (
    <section className="container-vz pb-28 pt-28 sm:pt-32 lg:pt-36">
      <h1 className="text-[clamp(2rem,1.3rem+2.6vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
        Your <span className="charm text-coral-700">enquiry</span>
      </h1>
      <p className="lead mt-3">This page is private to you. Keep the link: it shows every update and lets you write to your consultant.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_26rem]">
        <EnquiryBoard leads={[{ ...toBoard(lead, s), messages: undefined }]} />
        <aside className="glass glass-strong h-fit rounded-xl p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">Messages and documents</h2>
          <CustomerConversation scope={{ kind: "lead", leadId: lead.id }} initial={s.threads[`lead:${lead.id}`] ?? []} label={`Messages about ${lead.ref}`} emptyText="No messages yet." className="mt-5" />
        </aside>
      </div>
    </section>
  );
}

/** A quiet note so reviewers know nothing is really sent. */
/**
 * The review build's note: a small tag in a corner that fades out once the
 * page scrolls and comes back at the top. It never takes a click.
 */
export function DemoBanner() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const onScroll = () => setHidden(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <p
      aria-hidden={hidden || undefined}
      className={`pointer-events-none fixed right-4 top-[84px] z-[85] flex items-center gap-1.5 rounded-pill bg-deep/85 px-3 py-1.5 text-xs font-semibold text-snow shadow-md transition-[opacity,transform] duration-300 motion-reduce:transition-none lg:bottom-4 lg:right-5 lg:top-auto ${hidden ? "translate-y-1 opacity-0" : "opacity-100"}`}
    >
      <Info aria-hidden className="size-3.5 text-sky-300" />
      Review build, nothing is sent. Code <span className="font-data">{DEMO_CODE}</span>
    </p>
  );
}
