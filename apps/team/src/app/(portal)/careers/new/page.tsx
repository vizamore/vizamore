import type { Metadata } from "next";
import { prisma } from "@vizamore/db";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { PostingEditor } from "../posting-editor";

export const metadata: Metadata = { title: "New posting" };

export default async function NewPosting() {
  await requirePerm("careers.manage");
  const departments = await prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader back={{ href: "/careers", label: "Careers" }} title="New job posting" />
      <PostingEditor
        id={null}
        departments={departments}
        initial={{
          title: "", slug: "", departmentId: null, location: "Dubai, UAE", employmentType: "Full-time", workMode: "On-site",
          summary: "", body: "## What you'll do\n\n- \n\n## What you bring\n\n- ", status: "DRAFT", closesAt: "",
        }}
      />
    </>
  );
}
