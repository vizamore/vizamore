import "server-only";
import { prisma } from "@vizamore/db";
import type { StaffUser } from "@/lib/auth";

/** Options for the person editor. Superadmin is only offered to people who manage roles. */
export async function employeeFormOptions(user: StaffUser) {
  const [departments, teams, roles, managers] = await Promise.all([
    prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.team.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, departmentId: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, key: true } }),
    prisma.employee.findMany({ where: { status: "ACTIVE" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return {
    departments,
    teams,
    roles: roles.filter((r) => r.key !== "superadmin" || user.perms.has("roles.manage")),
    managers,
  };
}
