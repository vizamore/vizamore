import type { Metadata } from "next";
import { prisma } from "@vizamore/db";
import { DEFAULT_SIGNATURE_TEMPLATE, WEBMAIL_DEFAULTS, type WebmailKey } from "@vizamore/core";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { WebmailForm } from "@/components/webmail-form";

export const metadata: Metadata = { title: "Webmail settings" };

export default async function WebmailSettingsPage() {
  await requirePerm("webmail.settings");
  const org = await prisma.webmailSetting.findUnique({ where: { username: "*" } });
  return (
    <>
      <PageHeader
        back={{ href: "/mail", label: "Mailboxes" }}
        title="Webmail settings"
        description="How Roundcube at mail.vizamore.com behaves for everyone. Changes apply the next time each person signs in to webmail."
      />
      <WebmailForm
        mode="org"
        values={{ ...WEBMAIL_DEFAULTS, ...((org?.settings ?? {}) as object) }}
        locked={(org?.lockedKeys ?? []) as WebmailKey[]}
        signatureTemplate={org?.signatureTemplate ?? DEFAULT_SIGNATURE_TEMPLATE}
      />
    </>
  );
}
