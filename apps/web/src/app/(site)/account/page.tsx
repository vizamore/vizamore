import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "@vizamore/ui/icons";
import { prisma } from "@vizamore/db";
import { COUNTRIES, formatPhone } from "@vizamore/core";
import { loadThread } from "@vizamore/mail";
import { buttonClass } from "@vizamore/ui";
import { currentCustomer } from "@/lib/session";
import { signOut } from "@/lib/actions/account";
import { EnquiryBoard, type BoardLead } from "@/components/account/enquiry-board";
import { LiveUpdatesPrompt } from "@/components/account/live-updates";
import { CustomerConversation } from "@/components/conversation/customer-conversation";
import { boardInclude, toBoardLead } from "@/lib/board";
import { DemoAccount } from "@/demo/views";
import { ProfileForm } from "@/components/account/profile-form";
import { Chibi } from "@/components/chibi";

export const metadata: Metadata = { title: "My enquiries", robots: { index: false } };

export default async function AccountPage() {
  if (process.env.NEXT_PUBLIC_DEMO === "1") return <DemoAccount />;
  const customer = await currentCustomer();
  if (!customer) redirect("/account/sign-in");

  const leads = await prisma.lead.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" }, include: boardInclude });
  const [threads, unread, profileThread] = await Promise.all([
    Promise.all(leads.map((l) => loadThread({ leadId: l.id }))),
    prisma.message.groupBy({ by: ["leadId"], where: { lead: { customerId: customer.id }, author: "STAFF", readByCustomerAt: null }, _count: true }),
    loadThread({ customerId: customer.id }),
  ]);
  const unreadBy = new Map(unread.map((u) => [u.leadId, u._count]));
  const board: BoardLead[] = leads.map((l, i) => ({ ...toBoardLead(l), messages: threads[i], unread: unreadBy.get(l.id) ?? 0 }));

  const first = customer.name.split(" ")[0];
  const nationality = COUNTRIES.find((c) => c.code === customer.nationality);

  return (
    <section className="container-vz pb-28 pt-28 sm:pt-32 lg:pt-36">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">Hi {first}</h1>
          <p className="lead mt-3">
            {board.length ? openLine(board.filter((b) => !["COMPLETED", "CLOSED"].includes(b.status)).length) : "Your enquiries will show up here."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/" className={buttonClass("accent", "md")}>
            New enquiry
          </Link>
          <form action={signOut}>
            <button type="submit" className={buttonClass("ghost", "md")}>
              <LogOut aria-hidden className="size-4" /> Sign out
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 lg:hidden">
        <LiveUpdatesPrompt />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          {board.length ? (
            <EnquiryBoard leads={board} />
          ) : (
            <div className="glass flex flex-col items-center rounded-xl px-6 py-16 text-center">
              <Chibi n="096" width={130} />
              <h2 className="mt-4 text-2xl font-extrabold">No enquiries yet</h2>
              <p className="mt-2 max-w-md text-ink-600">Send one from the home page and it will appear here with every update from your consultant.</p>
              <Link href="/" className={buttonClass("primary", "md", "mt-6")}>
                Get info on another trip
              </Link>
            </div>
          )}
        </div>
        <aside className="grid h-fit gap-8">
          <section id="messages" className="glass glass-strong scroll-mt-28 rounded-xl p-5 sm:p-6">
            <h2 className="text-xl font-extrabold">Messages and documents</h2>
            <p className="mt-1 text-ink-700">For anything not tied to one enquiry: questions, or documents to keep on file with us.</p>
            <CustomerConversation
              scope={{ kind: "profile" }}
              initial={profileThread}
              label="Messages with Vizamore"
              emptyText="Nothing here yet. Write to us or share a document and the team will reply."
              className="mt-5"
            />
          </section>
          <ProfileForm
            email={customer.email}
            initial={{
              name: customer.name,
              nationality: customer.nationality,
              phone: customer.phoneE164 ? formatPhone(customer.phoneE164) : "",
            }}
            nationalityLabel={nationality?.nationality ?? customer.nationality}
          />
        </aside>
      </div>
    </section>
  );
}

function openLine(n: number) {
  if (n === 0) return "No open enquiries. Everything here is finished.";
  return `You have ${n} open ${n === 1 ? "enquiry" : "enquiries"}.`;
}
