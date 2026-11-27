import type { Metadata } from "next";
import { prisma } from "@vizamore/db";
import { requireStaff } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Card, Dl } from "@/components/bits";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "My account" };

export default async function MyAccount({ searchParams }: PageProps<"/account">) {
  const user = await requireStaff({ allowPasswordChange: true });
  const first = (await searchParams).first === "1" || user.mustChangePassword;
  const e = await prisma.employee.findUniqueOrThrow({ where: { id: user.id }, include: { department: true, team: true } });
  return (
    <>
      <PageHeader
        title={first ? "Choose your password" : "My account"}
        description={first ? "You signed in with a one-time password. Pick your own to continue." : undefined}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <PasswordForm first={first} />
        {!first ? (
          <Card title="Your details">
            <Dl
              rows={[
                { k: "Name", v: e.name },
                { k: "Work email", v: e.email },
                { k: "Role", v: user.roleName ?? "None" },
                { k: "Department", v: e.department?.name ?? "None" },
                { k: "Team", v: e.team?.name ?? "None" },
                { k: "Mailbox", v: e.mailboxAddress ?? "None" },
                { k: "Password changed", v: e.passwordChangedAt ? e.passwordChangedAt.toLocaleDateString("en-GB") : "Never" },
              ]}
            />
            <p className="mt-4 text-sm text-ink-600">To change these, ask HR or an admin. Your webmail password is separate and is changed in webmail settings.</p>
          </Card>
        ) : null}
      </div>
    </>
  );
}
