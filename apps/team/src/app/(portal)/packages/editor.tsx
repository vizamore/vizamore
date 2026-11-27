"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash, X } from "lucide-react";
import { COUNTRIES, slugify } from "@vizamore/core";
import { Button, ErrorText, GlassDialog, SearchSelect, Segmented, Spinner, Switch, TextArea, TextField, cn, useToast } from "@vizamore/ui";
import { deletePackage, imageLibrary, savePackage, uploadPackageImage, type PackageInput } from "@/lib/actions/packages";

const COUNTRY_SECTIONS = [{ id: "all", options: COUNTRIES.map((c) => ({ value: c.code, label: c.name, flag: c.code })) }];
const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

type Day = { day: number; title: string; detail: string };

export function PackageEditor({ id, initial, categories }: { id: string | null; initial: PackageInput; categories: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(() => ({
    ...initial,
    destinationsText: initial.destinations.join(", "),
    inclusionsText: initial.inclusions.join("\n"),
    exclusionsText: initial.exclusions.join("\n"),
    priceText: initial.priceFrom === null || initial.priceFrom === undefined ? "" : String(initial.priceFrom),
  }));
  const [days, setDays] = useState<Day[]>((initial.itinerary as Day[]) ?? []);
  const [slugTouched, setSlugTouched] = useState(!!id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState(false);
  const [pending, start] = useTransition();
  const [picker, setPicker] = useState<null | "hero" | "gallery">(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (patch: Partial<typeof v>) => setV((x) => ({ ...x, ...patch }));

  function save() {
    const payload: PackageInput = {
      title: v.title,
      slug: v.slug,
      summary: v.summary,
      body: v.body,
      destinations: v.destinationsText.split(",").map((s) => s.trim()).filter(Boolean),
      countryCodes: v.countryCodes,
      category: v.category,
      nights: v.nights,
      days: v.days,
      priceFrom: v.priceText.trim() ? Number(v.priceText.replace(/[^\d]/g, "")) : null,
      priceNote: v.priceNote ?? null,
      heroImage: v.heroImage,
      gallery: v.gallery,
      inclusions: lines(v.inclusionsText),
      exclusions: lines(v.exclusionsText),
      itinerary: days.map((d, i) => ({ ...d, day: i + 1 })),
      featured: v.featured,
      sortOrder: v.sortOrder,
      status: v.status,
      isSample: v.isSample,
    };
    start(async () => {
      const r = await savePackage(id, payload);
      if (!r.ok) {
        setErrors(r.errors ?? {});
        toast({ tone: "error", message: r.message });
        return;
      }
      setErrors({});
      toast({ tone: "success", message: r.message });
      if (!id) router.replace(`/packages/${r.id}`);
      else router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="grid content-start gap-6">
        <section className="card grid gap-5 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">The tour</h2>
          <TextField
            label="Title"
            value={v.title}
            onChange={(t) => set({ title: t, ...(slugTouched ? {} : { slug: slugify(t) }) })}
            error={errors.title}
          />
          <TextField
            label="Web address"
            help={`${site}/tours/${v.slug || slugify(v.title) || "…"}`}
            value={v.slug ?? ""}
            onChange={(s) => {
              setSlugTouched(true);
              set({ slug: s });
            }}
            error={errors.slug}
          />
          <TextArea label="Summary" help="One or two sentences for cards and search results." value={v.summary} onChange={(s) => set({ summary: s })} rows={2} maxLength={300} error={errors.summary} />
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-sm font-semibold">Description</span>
              <Segmented label="Editor mode" size="sm" value={preview ? "preview" : "write"} onChange={(m) => setPreview(m === "preview")} options={[{ value: "write", label: "Write" }, { value: "preview", label: "Preview" }]} />
            </div>
            {preview ? (
              <div className="prose-vz min-h-40 rounded-sm border border-ink-200 bg-white p-4">
                <ReactMarkdown>{v.body || "_Nothing yet._"}</ReactMarkdown>
              </div>
            ) : (
              <TextArea label="Description (Markdown)" help="Use ## for headings and - for bullet points." value={v.body ?? ""} onChange={(s) => set({ body: s })} rows={8} />
            )}
          </div>
        </section>

        <section className="card grid gap-5 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Where and how long</h2>
          <TextField label="Destination names" help="Comma separated, as shown on the card. For example: Tbilisi, Kazbegi" value={v.destinationsText} onChange={(s) => set({ destinationsText: s })} error={errors.destinations} />
          <SearchSelect multiple label="Countries" placeholder="Countries this tour covers" sections={COUNTRY_SECTIONS} value={v.countryCodes} onChange={(c) => set({ countryCodes: c })} error={errors.countryCodes} />
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <TextField label="Holiday type" value={v.category} onChange={(s) => set({ category: s })} error={errors.category} />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <button key={c} type="button" onClick={() => set({ category: c })} className={cn("rounded-pill px-2.5 py-1 text-sm font-semibold", v.category === c ? "bg-deep text-snow" : "bg-ink-100 text-ink-700 hover:bg-ink-200")}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <TextField label="Nights" inputMode="numeric" value={String(v.nights)} onChange={(s) => set({ nights: Number(s.replace(/\D/g, "")) || 0 })} error={errors.nights} />
            <TextField label="Days" inputMode="numeric" value={String(v.days)} onChange={(s) => set({ days: Number(s.replace(/\D/g, "")) || 0 })} error={errors.days} />
          </div>
        </section>

        <section className="card grid gap-5 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Day by day</h2>
            <Button size="sm" variant="secondary" onPress={() => setDays((d) => [...d, { day: d.length + 1, title: "", detail: "" }])}>
              <Plus aria-hidden className="size-4" /> Add day
            </Button>
          </div>
          {days.length ? (
            <ol className="grid gap-4">
              {days.map((d, i) => (
                <li key={i} className="grid gap-3 rounded-lg bg-ink-50 p-4 sm:grid-cols-[3rem_1fr_auto]">
                  <span className="grid size-10 place-items-center rounded-full bg-deep font-data font-semibold text-snow">{i + 1}</span>
                  <div className="grid gap-3">
                    <TextField label={`Day ${i + 1} title`} value={d.title} onChange={(t) => setDays((all) => all.map((x, k) => (k === i ? { ...x, title: t } : x)))} />
                    <TextArea label="What happens" value={d.detail} onChange={(t) => setDays((all) => all.map((x, k) => (k === i ? { ...x, detail: t } : x)))} rows={2} maxLength={600} />
                  </div>
                  <div className="flex gap-1 sm:flex-col">
                    <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => setDays((all) => { const n = [...all]; [n[i - 1], n[i]] = [n[i]!, n[i - 1]!]; return n; })} className="grid size-9 place-items-center rounded-full hover:bg-white disabled:opacity-30">
                      <ArrowUp aria-hidden className="size-4" />
                    </button>
                    <button type="button" aria-label="Move down" disabled={i === days.length - 1} onClick={() => setDays((all) => { const n = [...all]; [n[i + 1], n[i]] = [n[i]!, n[i + 1]!]; return n; })} className="grid size-9 place-items-center rounded-full hover:bg-white disabled:opacity-30">
                      <ArrowDown aria-hidden className="size-4" />
                    </button>
                    <button type="button" aria-label={`Remove day ${i + 1}`} onClick={() => setDays((all) => all.filter((_, k) => k !== i))} className="grid size-9 place-items-center rounded-full text-error hover:bg-error-bg">
                      <Trash aria-hidden className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-ink-600">No days yet. An itinerary helps people picture the trip.</p>
          )}
          <ErrorText>{errors.itinerary}</ErrorText>
        </section>

        <section className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <TextArea label="Included" help="One item per line." value={v.inclusionsText} onChange={(s) => set({ inclusionsText: s })} rows={6} />
          <TextArea label="Not included" help="One item per line." value={v.exclusionsText} onChange={(s) => set({ exclusionsText: s })} rows={6} />
        </section>
      </div>

      <div className="grid content-start gap-6 xl:sticky xl:top-6 xl:self-start">
        <section className="card grid gap-4 p-5">
          <Segmented
            label="Status"
            value={v.status}
            onChange={(s) => set({ status: s })}
            options={[
              { value: "DRAFT", label: "Draft" },
              { value: "PUBLISHED", label: "Published" },
              { value: "ARCHIVED", label: "Archived" },
            ]}
          />
          <Switch isSelected={v.featured} onChange={(f) => set({ featured: f })}>
            Featured on the home page
          </Switch>
          {v.isSample ? (
            <Switch isSelected={v.isSample} onChange={(f) => set({ isSample: f })}>
              Sample content (turn off once prices are real)
            </Switch>
          ) : null}
          <TextField label="Order" help="Lower numbers show first." inputMode="numeric" value={String(v.sortOrder)} onChange={(s) => set({ sortOrder: Number(s.replace(/\D/g, "")) || 0 })} />
          <Button variant="primary" size="lg" isPending={pending} onPress={save}>
            {v.status === "PUBLISHED" ? "Save and publish" : "Save"}
          </Button>
          {id ? (
            <a href={`${site}/tours/${v.slug}`} target="_blank" rel="noopener noreferrer" className="text-center text-sm font-bold text-sky-700 hover:underline">
              View on the website
            </a>
          ) : null}
        </section>

        <section className="card grid gap-4 p-5">
          <h2 className="text-lg font-extrabold">Price</h2>
          <TextField label="From (AED per person)" inputMode="numeric" help="Leave empty to show “Ask for a quote”." value={v.priceText} onChange={(s) => set({ priceText: s })} error={errors.priceFrom} />
          <TextField label="Price note" value={v.priceNote ?? ""} onChange={(s) => set({ priceNote: s })} help="For example: Per person, twin sharing, from Dubai." />
        </section>

        <section className="card grid gap-4 p-5">
          <h2 className="text-lg font-extrabold">Photos</h2>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">Main photo</span>
            <button type="button" onClick={() => setPicker("hero")} className={cn("relative block aspect-[16/10] w-full overflow-hidden rounded-md border-2 border-dashed bg-ink-50", errors.heroImage ? "border-error" : "border-ink-300")}>
              {v.heroImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${site}${v.heroImage}`} alt="" className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center text-ink-600">
                  <ImagePlus aria-hidden className="size-7" />
                </span>
              )}
              <span className="absolute bottom-2 right-2 rounded-pill bg-white/90 px-3 py-1 text-sm font-bold">Change</span>
            </button>
            <ErrorText>{errors.heroImage}</ErrorText>
          </div>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">Gallery</span>
            <div className="grid grid-cols-3 gap-2">
              {v.gallery.map((g) => (
                <div key={g} className="relative aspect-square overflow-hidden rounded-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${site}${g}`} alt="" className="size-full object-cover" />
                  <button type="button" aria-label="Remove photo" onClick={() => set({ gallery: v.gallery.filter((x) => x !== g) })} className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-white/90">
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
              ))}
              {v.gallery.length < 8 ? (
                <button type="button" onClick={() => setPicker("gallery")} className="grid aspect-square place-items-center rounded-md border-2 border-dashed border-ink-300 text-ink-600 hover:border-sky-500 hover:text-sky-700" aria-label="Add photo">
                  <Plus aria-hidden className="size-6" />
                </button>
              ) : null}
            </div>
          </div>
        </section>

        {id ? (
          <Button variant="ghost" className="text-error hover:bg-error-bg" onPress={() => setConfirmDelete(true)}>
            <Trash aria-hidden className="size-4" /> Delete tour
          </Button>
        ) : null}
      </div>

      <ImagePicker
        open={picker !== null}
        onClose={() => setPicker(null)}
        onPick={(path) => {
          if (picker === "hero") set({ heroImage: path });
          else if (!v.gallery.includes(path)) set({ gallery: [...v.gallery, path] });
          setPicker(null);
        }}
      />

      <GlassDialog isOpen={confirmDelete} onOpenChange={setConfirmDelete} title="Delete this tour?" size="sm">
        <p className="mt-3 text-ink-700">It comes off the website. If any enquiries point at it, it&apos;s archived instead so their history stays intact.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onPress={() => setConfirmDelete(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            isPending={pending}
            onPress={() =>
              start(async () => {
                const r = await deletePackage(id!);
                toast({ tone: r.ok ? "success" : "error", message: r.message });
                if (r.ok) router.replace("/packages");
              })
            }
          >
            Delete
          </Button>
        </div>
      </GlassDialog>
    </div>
  );
}

function ImagePicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (path: string) => void }) {
  const toast = useToast();
  const [lib, setLib] = useState<string[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open && !lib) imageLibrary().then(setLib).catch(() => setLib([]));
  }, [open, lib]);

  async function upload(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.set("file", file);
    const r = await uploadPackageImage(fd);
    setUploading(false);
    if (!r.ok) {
      toast({ tone: "error", message: r.message });
      return;
    }
    setLib((l) => [r.path, ...(l ?? [])]);
    onPick(r.path);
  }

  return (
    <GlassDialog isOpen={open} onOpenChange={(o) => !o && onClose()} title="Choose a photo" size="lg">
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="primary" size="sm" onPress={() => fileRef.current?.click()} isPending={uploading}>
          <ImagePlus aria-hidden className="size-4" /> Upload a photo
        </Button>
        <span className="text-sm text-ink-600">JPG, PNG or WebP, at least 1200 px wide. We resize and compress it.</span>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Photo file" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </div>
      {lib === null ? (
        <div className="grid place-items-center py-16">
          <Spinner className="size-6 text-sky-600" label="Loading photos" />
        </div>
      ) : (
        <ul className="mt-5 grid max-h-[60vh] grid-cols-2 gap-2 overflow-auto sm:grid-cols-4">
          {lib.map((p) => (
            <li key={p}>
              <button type="button" onClick={() => onPick(p)} className="block aspect-[4/3] w-full overflow-hidden rounded-md outline-hidden ring-sky-500 hover:ring-2 focus-visible:ring-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${site}${p}`} alt={p.split("/").pop()} loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </GlassDialog>
  );
}

