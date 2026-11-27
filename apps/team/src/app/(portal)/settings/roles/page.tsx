import type { Metadata } from "next";
import { prisma } from "@vizamore/db";
import { PERMISSIONS } from "@vizamore/core";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { RolesMatrix } from "./matrix";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  await requirePerm("roles.manage");
  const roles = await prisma.role.findMany({ orderBy: [{ system: "desc" }, { createdAt: "asc" }], include: { _count: { select: { employees: true } } } });
  return (
    <>
      <PageHeader title="Roles and permissions" description="What each role can see and do. The server checks these on every page and action." />
      <RolesMatrix
        permissions={PERMISSIONS.map((p) => ({ key: p.key, group: p.group, label: p.label }))}
        roles={roles.map((r) => ({ id: r.id, key: r.key, name: r.name, description: r.description, system: r.system, people: r._count.employees, permissions: r.permissions }))}
      />
    </>
  );
}
