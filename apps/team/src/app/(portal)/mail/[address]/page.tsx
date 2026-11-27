import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@vizamore/db";
import { WEBMAIL_DEFAULTS, type WebmailKey } from "@vizamore/core";
import { BoardStatus } from "@vizamore/ui";
import { getMailbox } from "@vizamore/mail/iredmail";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Card, Dl } from "@/components/bits";
import { WebmailForm } from "@/components/webmail-form";
import { MailboxControls } from "./controls";

export async function generateMetadata({ params }: PageProps<"/mail/[address]">): Promise<Metadata> {
  return { title: decodeURIComponent((await params).address) };
}

export default async function MailboxPage({ params }: PageProps<"/mail/[address]">) {
  const user = await requirePerm("mail.manage", "webmail.settings");
  const address = decodeURIComponent((await params).address).toLowerCase();
  const box = await getMailbox(address);
  if (!box) notFound();
  const [org, own, person] = await Promise.all([
    prisma.webmailSetting.findUnique({ where: { username: "*" } }),
    prisma.webmailSetting.findUnique({ where: { username: address } }),
    prisma.employee.findFirst({ where: { mailboxAddress: address }, select: { id: true, name: true, title: true } }),
  ]);

  return (
    <>
      <PageHeader
        back={{ href: "/mail", label: "Mailboxes" }}
        title={address}
        description={box.name}
        actions={<BoardStatus label={box.active ? "Active" : "Disabled"} tone={box.active ? "success" : "muted"} />}
      />
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <div className="grid content-start gap-6">
          <Card title="Account">
            <Dl
              rows={[
                { k: "Person", v: person ? <Link className="font-bold text-sky-700 hover:underline" href={`/people/${person.id}`}>{person.name}</Link> : "Not linked" },
                { k: "Messages", v: <span className="font-data">{box.messages.toLocaleString("en-US")}</span> },
                { k: "Created", v: box.created.toLocaleDateString("en-GB") },
                { k: "Password changed", v: box.passwordChanged ? box.passwordChanged.toLocaleDateString("en-GB") : "Never" },
              ]}
            />
          </Card>
          {user.perms.has("mail.manage") ? <MailboxControls address={address} name={box.name} quotaMB={box.quotaMB} active={box.active} aliases={box.aliases} /> : null}
        </div>
        {user.perms.has("webmail.settings") ? (
          <WebmailForm
            mode="user"
            address={address}
            values={(own?.settings ?? {}) as object}
            orgValues={{ ...WEBMAIL_DEFAULTS, ...((org?.settings ?? {}) as object) }}
            locked={(org?.lockedKeys ?? []) as WebmailKey[]}
            identityName={own?.identityName ?? box.name}
            identitySignature={own?.identitySignature ?? ""}
          />
        ) : null}
      </div>
    </>
  );
}
