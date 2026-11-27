"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, FileUp } from "@vizamore/ui/icons";
import { Button, ErrorText, PhoneField, TextArea, TextField, cn, useToast, type PhoneValue } from "@vizamore/ui";
import { applyForJob } from "@/lib/actions/careers";

export function ApplyForm({ postingId, title }: { postingId: string; title: string }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState<PhoneValue>({ country: "AE", number: "" });
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function submit() {
    const fd = new FormData();
    fd.set("postingId", postingId);
    fd.set("name", name);
    fd.set("email", email);
    fd.set("phoneCountry", phone.country);
    fd.set("phone", phone.number);
    fd.set("coverNote", note);
    if (file) fd.set("cv", file);
    start(async () => {
      const res = await applyForJob(fd);
      if (!res.ok) {
        setErrors(res.errors ?? {});
        if (res.message) toast({ tone: "error", message: res.message });
        return;
      }
      setDone(true);
    });
  }

  if (done) {
    return (
      <div className="glass glass-strong rounded-xl p-8 text-center">
        <CheckCircle2 aria-hidden className="mx-auto size-12 text-success" />
        <h2 className="mt-4 text-2xl font-extrabold">Application sent</h2>
        <p className="mt-2 text-ink-700">Thanks for applying for {title}. We&apos;ve emailed you a copy, and HR will be in touch if it&apos;s a match.</p>
      </div>
    );
  }

  return (
    <form
      className="glass glass-strong grid gap-5 rounded-xl p-5 sm:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <h2 className="text-2xl font-extrabold">Apply for this role</h2>
      <TextField label="Full name" value={name} onChange={setName} autoComplete="name" error={errors.name} />
      <TextField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" error={errors.email} />
      <PhoneField label="Phone (optional)" value={phone} onChange={setPhone} error={errors.phone} />
      <div>
        <span className="mb-1.5 block text-sm font-semibold">CV (PDF, up to 5 MB)</span>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className={cn(
            "flex w-full items-center gap-3 rounded-md border-2 border-dashed px-4 py-5 text-left transition-colors hover:border-sky-500 hover:bg-sky-50",
            errors.cv ? "border-error" : "border-ink-300",
          )}
        >
          <FileUp aria-hidden className="size-6 shrink-0 text-sky-600" />
          <span className="min-w-0">
            <span className="block truncate font-bold">{file ? file.name : "Choose a PDF"}</span>
            <span className="block text-sm text-ink-600">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : "Choose the file from your device"}</span>
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          aria-label="CV file"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setErrors((x) => ({ ...x, cv: "" }));
          }}
        />
        <ErrorText>{errors.cv}</ErrorText>
      </div>
      <TextArea label="Anything you'd like us to know (optional)" value={note} onChange={setNote} rows={4} maxLength={3000} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px" />
      <Button type="submit" variant="primary" size="lg" isPending={pending}>
        Send application
      </Button>
      <p className="text-sm text-ink-600">We use your details only to assess this application. See the privacy policy in the footer.</p>
    </form>
  );
}
