import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@vizamore/db";
import { COUNTRIES, SERVICE_LABEL, formatPhone, timeAgo } from "@vizamore/core";
import { customerWhere, leadWhere, requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Card, Dl, LeadStatusPill } from "@/components/bits";
import { CustomerEditor } from "./editor";
import { StaffConversation } from "@/components/staff-conversation";
import { loadThread, markThreadRead } from "@vizamore/mail";

export const metadata: Metadata = { title: "Customer" };

export default async function CustomerPage({ params }: PageProps<"/customers/[id]">) {
  const user = await requirePerm("customers.view");
  const { id } = await params;
  const c = await prisma.customer.findFirst({ where: { AND: [{ id }, await customerWhere(user)] } });
  if (!c) notFound();
  const leads = await prisma.lead.findMany({ where: { AND: [{ customerId: c.id }, await leadWhere(user)] }, orderBy: { createdAt: "desc" } });
  const nat = COUNTRIES.find((x) => x.code === c.nationality);
  const thread = await loadThread({ customerId: c.id });
  await markThreadRead({ customerId: c.id }, "STAFF");

  return (
    <>
      <PageHeader back={{ href: "/customers", label: "Customers" }} title={c.name} description={c.email} />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="grid content-start gap-6">
        <Card title={`Enquiries (${leads.length})`}>
          {leads.length ? (
            <ul className="divide-y divide-ink-100">
              {leads.map((l) => (
                <li key={l.id}>
                  <Link href={`/leads/${l.id}`} className="-mx-2 grid gap-2 rounded-md px-2 py-3 hover:bg-sky-50 sm:grid-cols-[7.5rem_1fr_auto] sm:items-center">
                    <span className="font-data text-sm font-semibold">{l.ref}</span>
                    <span>
                      <span className="block font-bold">{l.summary}</span>
                      <span className="text-sm text-ink-600">
                        {SERVICE_LABEL[l.service]} · {timeAgo(l.createdAt)}
                      </span>
                    </span>
                    <LeadStatusPill status={l.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ink-600">No enquiries you can see.</p>
          )}
        </Card>
        <section id="messages" className="scroll-mt-24">
          <Card title="Profile messages and documents">
            <StaffConversation scope={{ kind: "customer", id: c.id }} initial={thread} canSend={user.perms.has("customers.edit")} />
          </Card>
        </section>
        </div>
        <div className="grid content-start gap-6">
          <Card title="Details">
            <Dl
              rows={[
                { k: "Nationality", v: nat?.nationality ?? c.nationality },
                { k: "Phone", v: c.phoneE164 ? <span className="font-data">{formatPhone(c.phoneE164)}</span> : "None" },
                { k: "Email confirmed", v: c.emailVerifiedAt ? c.emailVerifiedAt.toLocaleDateString("en-GB") : "No" },
                { k: "Joined", v: c.createdAt.toLocaleDateString("en-GB") },
                { k: "Last sign-in", v: c.lastLoginAt ? timeAgo(c.lastLoginAt) : "Never" },
              ]}
            />
          </Card>
          {user.perms.has("customers.edit") ? (
            <CustomerEditor id={c.id} initial={{ name: c.name, nationality: c.nationality, notes: c.notes ?? "" }} />
          ) : null}
        </div>
      </div>
    </>
  );
}
