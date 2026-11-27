import type { Metadata } from "next";
import Link from "next/link";
import { Building2, UserPlus } from "lucide-react";
import { prisma, type Prisma } from "@vizamore/db";
import { initials } from "@vizamore/core";
import { BoardStatus, buttonClass } from "@vizamore/ui";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Tabs } from "@/components/bits";
import { SearchBox } from "@/components/search-box";

export const metadata: Metadata = { title: "People" };

export default async function PeoplePage({ searchParams }: PageProps<"/people">) {
  const user = await requirePerm("people.manage", "departments.manage");
  const sp = await searchParams;
  const tab = sp.tab === "left" ? "left" : "active";
  const q = String(sp.q ?? "").slice(0, 80);
  const dept = String(sp.dept ?? "");
  const where: Prisma.EmployeeWhereInput = {
    status: tab === "left" ? "LEFT" : "ACTIVE",
    ...(dept ? { departmentId: dept } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { title: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const [rows, active, left, depts] = await Promise.all([
    prisma.employee.findMany({ where, orderBy: { name: "asc" }, include: { department: true, team: true, role: true } }),
    prisma.employee.count({ where: { status: "ACTIVE" } }),
    prisma.employee.count({ where: { status: "LEFT" } }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ]);
  const canPeople = user.perms.has("people.manage");

  return (
    <>
      <PageHeader
        title="People"
        description="Everyone at Vizamore, their department, team and portal access."
        actions={
          <>
            {user.perms.has("departments.manage") ? (
              <Link href="/people/departments" className={buttonClass("secondary", "md")}>
                <Building2 aria-hidden className="size-4" /> Departments and teams
              </Link>
            ) : null}
            {canPeople ? (
              <Link href="/people/new" className={buttonClass("primary", "md")}>
                <UserPlus aria-hidden className="size-4" /> Add person
              </Link>
            ) : null}
          </>
        }
      />
      <Tabs
        current={tab}
        items={[
          { key: "active", label: "Current", count: active, href: "/people" },
          { key: "left", label: "Left", count: left, href: "/people?tab=left" },
        ]}
      />
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex-1">
          <SearchBox placeholder="Name, email or job title" initial={q} />
        </div>
        <nav aria-label="Departments" className="mb-4 flex flex-wrap gap-1.5">
          <Link href={`/people${tab === "left" ? "?tab=left" : ""}`} className={`inline-flex h-10 items-center rounded-pill px-3.5 text-sm font-bold ${!dept ? "bg-sky-600 text-snow" : "bg-white text-ink-700 shadow-sm"}`}>
            All departments
          </Link>
          {depts.map((d) => (
            <Link key={d.id} href={`/people?dept=${d.id}${tab === "left" ? "&tab=left" : ""}`} className={`inline-flex h-10 items-center rounded-pill px-3.5 text-sm font-bold ${dept === d.id ? "bg-sky-600 text-snow" : "bg-white text-ink-700 shadow-sm"}`}>
              {d.name}
            </Link>
          ))}
        </nav>
      </div>
      {rows.length ? (
        <div className="card overflow-hidden max-md:border-0 max-md:bg-transparent max-md:shadow-none">
          <div className="overflow-x-auto">
            <table className="table-vz table-cards">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Team</th>
                  <th>Portal role</th>
                  <th>Mailbox</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.id}>
                    <td data-label="Name">
                      <Link href={canPeople ? `/people/${e.id}` : "#"} className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sky-100 font-bold text-sky-800">{initials(e.name)}</span>
                        <span className="min-w-0 text-left">
                          <span className="block font-bold text-deep hover:text-sky-700">{e.name}</span>
                          <span className="block truncate text-sm text-ink-600">{e.title ?? e.email}</span>
                        </span>
                      </Link>
                    </td>
                    <td data-label="Department">{e.department?.name ?? <span className="text-ink-500">None</span>}</td>
                    <td data-label="Team">{e.team?.name ?? <span className="text-ink-500">None</span>}</td>
                    <td data-label="Portal role">{e.portalAccess && e.role ? <BoardStatus label={e.role.name} tone="info" /> : <span className="text-ink-500">No access</span>}</td>
                    <td data-label="Mailbox" className="break-all text-sm">{e.mailboxAddress ?? <span className="text-ink-500">None</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState title={tab === "left" ? "Nobody has left" : "No people match"} />
      )}
    </>
  );
}
