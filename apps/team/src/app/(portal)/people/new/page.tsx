import type { Metadata } from "next";
import { mailDomain } from "@vizamore/mail/iredmail";
import { requirePerm } from "@/lib/auth";
import { employeeFormOptions } from "@/lib/people-data";
import { PageHeader } from "@/components/page-header";
import { EmployeeForm } from "../employee-form";

export const metadata: Metadata = { title: "Add person" };

export default async function NewEmployee() {
  const user = await requirePerm("people.manage");
  const opts = await employeeFormOptions(user);
  return (
    <>
      <PageHeader back={{ href: "/people", label: "People" }} title="Add a person" />
      <EmployeeForm
        id={null}
        {...opts}
        canMail={user.perms.has("mail.manage")}
        mailDomain={mailDomain()}
        initial={{
          name: "", email: "", personalEmail: "", phone: "", title: "", departmentId: "", teamId: "", managerId: "",
          joinedAt: new Date().toISOString().slice(0, 10), portalAccess: false, roleId: "", mailboxAddress: null, status: "ACTIVE",
        }}
      />
    </>
  );
}
