import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@vizamore/db";
import { formatPhone, timeAgo } from "@vizamore/core";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { PostingEditor } from "../posting-editor";
import { ApplicationStatus } from "./application-status";

export const metadata: Metadata = { title: "Job posting" };

export default async function PostingAdmin({ params }: PageProps<"/careers/[id]">) {
  await requirePerm("careers.manage");
  const { id } = await params;
  const [p, departments] = await Promise.all([
    prisma.careerPosting.findUnique({ where: { id }, include: { applications: { orderBy: { createdAt: "desc" } } } }),
    prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHeader back={{ href: "/careers", label: "Careers" }} title={p.title} />
      <section aria-labelledby="apps-title" className="mb-8">
        <h2 id="apps-title" className="mb-3 text-xl font-extrabold">
          Applications <span className="font-data text-ink-600">({p.applications.length})</span>
        </h2>
        {p.applications.length ? (
          <div className="card overflow-hidden max-md:border-0 max-md:bg-transparent max-md:shadow-none">
            <div className="overflow-x-auto">
              <table className="table-vz table-cards">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Phone</th>
                    <th>CV</th>
                    <th>Received</th>
                    <th>Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {p.applications.map((a) => (
                    <tr key={a.id}>
                      <td data-label="Applicant">
                        <span className="block font-bold">{a.name}</span>
                        <a href={`mailto:${a.email}`} className="text-sm text-sky-700 hover:underline">
                          {a.email}
                        </a>
                        {a.coverNote ? <p className="mt-1 line-clamp-2 max-w-md text-sm text-ink-600" title={a.coverNote}>{a.coverNote}</p> : null}
                      </td>
                      <td data-label="Phone" className="whitespace-nowrap font-data">{a.phoneE164 ? formatPhone(a.phoneE164) : "None"}</td>
                      <td data-label="CV">
                        <a href={`/cv/${a.id}`} className="font-bold text-sky-700 hover:underline">
                          Download PDF
                        </a>
                      </td>
                      <td data-label="Received" className="whitespace-nowrap text-sm text-ink-600">{timeAgo(a.createdAt)}</td>
                      <td data-label="Stage">
                        <ApplicationStatus id={a.id} status={a.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <p className="card p-5 text-ink-600">No applications yet.</p>
        )}
      </section>
      <h2 className="mb-3 text-xl font-extrabold">Posting</h2>
      <PostingEditor
        id={p.id}
        departments={departments}
        initial={{
          title: p.title, slug: p.slug, departmentId: p.departmentId, location: p.location,
          employmentType: p.employmentType as "Full-time", workMode: p.workMode as "On-site", summary: p.summary, body: p.body,
          status: p.status, closesAt: p.closesAt ? p.closesAt.toISOString().slice(0, 10) : "",
        }}
      />
    </>
  );
}
