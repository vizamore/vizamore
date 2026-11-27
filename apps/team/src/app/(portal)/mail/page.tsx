import type { Metadata } from "next";
import Link from "next/link";
import { Settings2, TriangleAlert } from "lucide-react";
import { prisma } from "@vizamore/db";
import { BoardStatus, buttonClass } from "@vizamore/ui";
import { listMailboxes, mailDomain, type Mailbox } from "@vizamore/mail/iredmail";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/bits";
import { NewMailbox } from "./new-mailbox";

export const metadata: Metadata = { title: "Mailboxes" };

const mb = (bytes: number) => (bytes / 1024 / 1024 < 1024 ? `${Math.round(bytes / 1024 / 1024)} MB` : `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`);

export default async function MailPage() {
  const user = await requirePerm("mail.manage", "webmail.settings");
  let boxes: Mailbox[] = [];
  let error: string | null = null;
  try {
    boxes = await listMailboxes();
  } catch (e) {
    error = (e as Error).message;
  }
  const people = await prisma.employee.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true, mailboxAddress: true }, orderBy: { name: "asc" } });
  const owner = new Map(people.filter((p) => p.mailboxAddress).map((p) => [p.mailboxAddress!, p.name]));

  return (
    <>
      <PageHeader
        title="Mailboxes"
        description={`Company email on @${mailDomain()}. People sign in at the webmail with their address and password.`}
        actions={
          <>
            {user.perms.has("webmail.settings") ? (
              <Link href="/mail/settings" className={buttonClass("secondary", "md")}>
                <Settings2 aria-hidden className="size-4" /> Webmail settings
              </Link>
            ) : null}
            {user.perms.has("mail.manage") ? <NewMailbox domain={mailDomain()} people={people.filter((p) => !p.mailboxAddress).map((p) => ({ id: p.id, name: p.name }))} /> : null}
          </>
        }
      />
      {error ? (
        <div role="alert" className="mb-5 flex gap-3 rounded-lg bg-error-bg px-4 py-3 text-error">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p>
            <strong>Can&apos;t reach the mail database.</strong> Check VMAIL_DATABASE_URL and that the vmail role can read the mailbox table. ({error})
          </p>
        </div>
      ) : null}
      {boxes.length ? (
        <div className="card overflow-hidden max-md:border-0 max-md:bg-transparent max-md:shadow-none">
          <div className="overflow-x-auto">
            <table className="table-vz table-cards">
              <thead>
                <tr>
                  <th>Address</th>
                  <th>Name</th>
                  <th>Used</th>
                  <th>Status</th>
                  <th>Person</th>
                </tr>
              </thead>
              <tbody>
                {boxes.map((b) => {
                  const pct = b.quotaMB ? Math.min(100, Math.round((b.usedBytes / (b.quotaMB * 1024 * 1024)) * 100)) : 0;
                  return (
                    <tr key={b.username}>
                      <td data-label="Address">
                        <Link href={`/mail/${encodeURIComponent(b.username)}`} className="font-bold text-sky-700 hover:underline">
                          {b.username}
                        </Link>
                        {b.aliases.length ? <span className="block text-sm text-ink-600">+{b.aliases.length} alias{b.aliases.length === 1 ? "" : "es"}</span> : null}
                      </td>
                      <td data-label="Name">{b.name}</td>
                      <td data-label="Used" className="min-w-[10rem]">
                        <span className="font-data text-sm">
                          {mb(b.usedBytes)} of {b.quotaMB ? `${b.quotaMB >= 1024 ? `${b.quotaMB / 1024} GB` : `${b.quotaMB} MB`}` : "unlimited"}
                        </span>
                        {b.quotaMB ? (
                          <span className="mt-1 block h-1.5 w-full overflow-hidden rounded-pill bg-ink-100" aria-hidden>
                            <span className={`block h-full rounded-pill ${pct > 90 ? "bg-error" : pct > 75 ? "bg-warning" : "bg-sky-500"}`} style={{ width: `${pct}%` }} />
                          </span>
                        ) : null}
                      </td>
                      <td data-label="Status">
                        <BoardStatus label={b.active ? "Active" : "Disabled"} tone={b.active ? "success" : "muted"} />
                      </td>
                      <td data-label="Person">{owner.get(b.username) ?? <span className="text-ink-500">Not linked</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : !error ? (
        <EmptyState title="No mailboxes yet" body="Create the first one, or add a person in People and give them a mailbox there." />
      ) : null}
    </>
  );
}
