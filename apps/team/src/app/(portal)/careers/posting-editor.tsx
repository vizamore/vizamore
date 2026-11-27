"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Trash } from "lucide-react";
import { slugify } from "@vizamore/core";
import { Button, NativeSelect, Segmented, TextArea, TextField, useToast } from "@vizamore/ui";
import { deletePosting, savePosting, type PostingInput } from "@/lib/actions/careers";

const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function PostingEditor({ id, initial, departments }: { id: string | null; initial: PostingInput; departments: { id: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState(false);
  const [pending, start] = useTransition();
  const set = (p: Partial<PostingInput>) => setV((x) => ({ ...x, ...p }));

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <section className="card grid gap-4 p-5 sm:p-6">
        <TextField label="Job title" value={v.title} onChange={(s) => set({ title: s, ...(id ? {} : { slug: slugify(s) }) })} error={errors.title} />
        <TextField label="Web address" value={v.slug ?? ""} onChange={(s) => set({ slug: s })} help={`${site}/careers/${v.slug || "…"}`} error={errors.slug} />
        <TextArea label="Summary" help="Shown in the list of roles." value={v.summary} onChange={(s) => set({ summary: s })} rows={2} maxLength={240} error={errors.summary} />
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-semibold">Description</span>
            <Segmented label="Editor mode" size="sm" value={preview ? "p" : "w"} onChange={(m) => setPreview(m === "p")} options={[{ value: "w", label: "Write" }, { value: "p", label: "Preview" }]} />
          </div>
          {preview ? (
            <div className="prose-vz min-h-48 rounded-sm border border-ink-200 bg-white p-4">
              <ReactMarkdown>{v.body || "_Nothing yet._"}</ReactMarkdown>
            </div>
          ) : (
            <TextArea label="Description (Markdown)" help="## What you'll do, ## What you bring, and bullet points with -" value={v.body} onChange={(s) => set({ body: s })} rows={14} error={errors.body} />
          )}
        </div>
      </section>
      <div className="grid content-start gap-6">
        <section className="card grid gap-4 p-5">
          <Segmented label="Status" value={v.status} onChange={(s) => set({ status: s })} options={[{ value: "DRAFT", label: "Draft" }, { value: "OPEN", label: "Open" }, { value: "CLOSED", label: "Closed" }]} />
          <NativeSelect label="Department" value={v.departmentId ?? ""} onChange={(s) => set({ departmentId: s || null })} options={[{ value: "", label: "None" }, ...departments.map((d) => ({ value: d.id, label: d.name }))]} />
          <TextField label="Location" value={v.location} onChange={(s) => set({ location: s })} />
          <NativeSelect label="Type" value={v.employmentType} onChange={(s) => set({ employmentType: s as PostingInput["employmentType"] })} options={["Full-time", "Part-time", "Contract", "Internship"].map((x) => ({ value: x, label: x }))} />
          <NativeSelect label="Work mode" value={v.workMode} onChange={(s) => set({ workMode: s as PostingInput["workMode"] })} options={["On-site", "Hybrid", "Remote"].map((x) => ({ value: x, label: x }))} />
          <TextField label="Closes on (optional)" placeholder="2027-01-31" value={v.closesAt ?? ""} onChange={(s) => set({ closesAt: s })} help="YYYY-MM-DD. The posting hides itself after this date." />
          <Button
            variant="primary"
            size="lg"
            isPending={pending}
            onPress={() =>
              start(async () => {
                const r = await savePosting(id, v);
                if (!r.ok) {
                  setErrors(r.errors ?? {});
                  toast({ tone: "error", message: r.message });
                  return;
                }
                toast({ tone: "success", message: r.message });
                if (!id) router.replace(`/careers/${r.id}`);
                else router.refresh();
              })
            }
          >
            Save posting
          </Button>
        </section>
        {id ? (
          <Button
            variant="ghost"
            className="text-error hover:bg-error-bg"
            isPending={pending}
            onPress={() => start(async () => { const r = await deletePosting(id); toast({ tone: r.ok ? "success" : "error", message: r.message }); if (r.ok) router.replace("/careers"); })}
          >
            <Trash aria-hidden className="size-4" /> Delete posting
          </Button>
        ) : null}
      </div>
    </div>
  );
}
