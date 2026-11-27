import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@vizamore/db";
import { loadThread, markThreadRead } from "@vizamore/mail";
import { buttonClass } from "@vizamore/ui";
import { EnquiryBoard } from "@/components/account/enquiry-board";
import { CustomerConversation } from "@/components/conversation/customer-conversation";
import { boardInclude, toBoardLead } from "@/lib/board";
import { currentCustomer } from "@/lib/session";
import { DemoTrack } from "@/demo/views";

// The review build pre-renders one page; the browser fills it from the demo store.
export const generateStaticParams = process.env.NEXT_PUBLIC_DEMO === "1" ? async () => [{ token: "demo" }] : undefined;

export const metadata: Metadata = { title: "Your enquiry", robots: { index: false, follow: false } };

/** The private tracking page behind a tracking link: status, updates, messages and files. */
export default async function TrackedEnquiryPage({ params }: PageProps<"/track/[token]">) {
  const { token } = await params;
  if (process.env.NEXT_PUBLIC_DEMO === "1") return <DemoTrack />;
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) notFound();
  const lead = await prisma.lead.findUnique({ where: { trackToken: token }, include: boardInclude });
  if (!lead) notFound();

  const [thread, customer] = await Promise.all([loadThread({ leadId: lead.id }), currentCustomer()]);
  await markThreadRead({ leadId: lead.id }, "CUSTOMER");
  const owner = customer && customer.id === lead.customerId;

  return (
    <section className="container-vz pb-28 pt-28 sm:pt-32 lg:pt-36">
      <h1 className="text-[clamp(2rem,1.3rem+2.6vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
        Your <span className="charm text-coral-700">enquiry</span>
      </h1>
      <p className="lead mt-3">This page is private to you. Keep the link: it shows every update and lets you write to your consultant.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_26rem]">
        <EnquiryBoard leads={[toBoardLead(lead)]} />
        <aside id="messages" className="glass glass-strong h-fit rounded-xl p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">Messages and documents</h2>
          <p className="mt-1 text-ink-700">Ask anything or send what your consultant needs. We reply here and by email.</p>
          <CustomerConversation
            scope={{ kind: "lead", leadId: lead.id, token }}
            initial={thread}
            label={`Messages about ${lead.ref}`}
            emptyText="No messages yet. Questions, passport copies, bookings: send them here."
            className="mt-5"
          />
        </aside>
      </div>

      {!owner ? (
        <div className="mt-12 flex flex-col items-start gap-4 rounded-xl bg-[linear-gradient(160deg,var(--color-sky-100),var(--color-sky-200))] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-xl font-extrabold">Keep all your trips in one place</h2>
            <p className="mt-1 text-ink-700">With an account you sign in with an email code and see every enquiry, update and message together.</p>
          </div>
          <Link href="/account/sign-in" className={buttonClass("primary", "md", "shrink-0")}>
            Sign in or create one
          </Link>
        </div>
      ) : null}
    </section>
  );
}
