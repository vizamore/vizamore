import type { Metadata } from "next";
import { prisma } from "@vizamore/db";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { DepartmentsEditor } from "./editor";

export const metadata: Metadata = { title: "Departments and teams" };

export default async function DepartmentsPage() {
  await requirePerm("departments.manage");
  const [depts, people] = await Promise.all([
    prisma.department.findMany({
      orderBy: { name: "asc" },
      include: { teams: { orderBy: { name: "asc" }, include: { _count: { select: { members: true } } } }, _count: { select: { employees: true } } },
    }),
    prisma.employee.findMany({ where: { status: "ACTIVE" }, orderBy: { name: "asc" }, select: { id: true, name: true, departmentId: true } }),
  ]);
  return (
    <>
      <PageHeader
        back={{ href: "/people", label: "People" }}
        title="Departments and teams"
        description="Team leads see their team's leads. Department heads are shown on people's records."
      />
      <DepartmentsEditor
        people={people}
        departments={depts.map((d) => ({
          id: d.id,
          name: d.name,
          headId: d.headId,
          count: d._count.employees,
          teams: d.teams.map((t) => ({ id: t.id, name: t.name, leadId: t.leadId, count: t._count.members })),
        }))}
      />
    </>
  );
}
