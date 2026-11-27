import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@vizamore/db";
import { BoardStatus } from "@vizamore/ui";
import { mailDomain } from "@vizamore/mail/iredmail";
import { requirePerm } from "@/lib/auth";
import { employeeFormOptions } from "@/lib/people-data";
import { PageHeader } from "@/components/page-header";
import { EmployeeForm } from "../employee-form";

export const metadata: Metadata = { title: "Person" };

export default async function EmployeePage({ params }: PageProps<"/people/[id]">) {
  const user = await requirePerm("people.manage");
  const { id } = await params;
  const e = await prisma.employee.findUnique({ where: { id }, include: { role: true } });
  if (!e) notFound();
  const opts = await employeeFormOptions(user);
  // A superadmin's record can only be changed by someone who could grant the role.
  if (e.role?.key === "superadmin" && !opts.roles.some((r) => r.key === "superadmin")) {
    opts.roles = [...opts.roles, { id: e.role.id, name: e.role.name, key: e.role.key }];
  }
  return (
    <>
      <PageHeader
        back={{ href: "/people", label: "People" }}
        title={e.name}
        description={[e.title, e.lastLoginAt ? `Last portal sign-in ${e.lastLoginAt.toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}` : null].filter(Boolean).join(" · ")}
        actions={e.status === "LEFT" ? <BoardStatus label={`Left ${e.leftAt?.toLocaleDateString("en-GB") ?? ""}`} tone="muted" /> : null}
      />
      <EmployeeForm
        id={e.id}
        {...opts}
        canMail={user.perms.has("mail.manage")}
        mailDomain={mailDomain()}
        initial={{
          name: e.name,
          email: e.email,
          personalEmail: e.personalEmail ?? "",
          phone: e.phone ?? "",
          title: e.title ?? "",
          departmentId: e.departmentId ?? "",
          teamId: e.teamId ?? "",
          managerId: e.managerId ?? "",
          joinedAt: e.joinedAt ? e.joinedAt.toISOString().slice(0, 10) : "",
          portalAccess: e.portalAccess,
          roleId: e.roleId ?? "",
          mailboxAddress: e.mailboxAddress,
          status: e.status,
        }}
      />
    </>
  );
}
