import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@vizamore/db";
import { BoardStatus, buttonClass } from "@vizamore/ui";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/bits";

export const metadata: Metadata = { title: "Careers" };

export default async function CareersAdmin() {
  await requirePerm("careers.manage");
  const postings = await prisma.careerPosting.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    include: { department: true, applications: { select: { status: true } } },
  });
  return (
    <>
      <PageHeader
        title="Careers"
        description="Job postings on vizamore.com/careers and the applications they receive."
        actions={
          <Link href="/careers/new" className={buttonClass("primary", "md")}>
            <Plus aria-hidden className="size-4" /> New posting
          </Link>
        }
      />
      {postings.length ? (
        <ul className="grid gap-3">
          {postings.map((p) => {
            const fresh = p.applications.filter((a) => a.status === "NEW").length;
            return (
              <li key={p.id}>
                <Link href={`/careers/${p.id}`} className="card flex flex-col gap-3 p-5 transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-extrabold">{p.title}</h2>
                      <BoardStatus label={p.status === "OPEN" ? "Open" : p.status === "DRAFT" ? "Draft" : "Closed"} tone={p.status === "OPEN" ? "success" : p.status === "DRAFT" ? "neutral" : "muted"} />
                    </div>
                    <p className="mt-1 text-sm text-ink-600">
                      {[p.department?.name, p.location, p.employmentType, p.workMode].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <p className="text-ink-700">
                    <span className="font-data text-xl font-semibold">{p.applications.length}</span> applications
                    {fresh ? <span className="ml-2 rounded-pill bg-sky-100 px-2 py-0.5 text-sm font-bold text-sky-800">{fresh} new</span> : null}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="No postings yet" body="Write the first one and open it when you're ready to hire." />
      )}
    </>
  );
}
