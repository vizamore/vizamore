"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, FileUp } from "@vizamore/ui/icons";
import { Button, ErrorText, PhoneField, TextArea, TextField, cn, useToast, type PhoneValue } from "@vizamore/ui";
import { applyForJob } from "@/lib/actions/careers";
import { useLang, useTr } from "@/i18n/client";
import { msg } from "@/i18n/data";

export function ApplyForm({ postingId, title }: { postingId: string; title: string }) {
  const toast = useToast();
  const t = useTr();
  const lang = useLang();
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
        setErrors(Object.fromEntries(Object.entries(res.errors ?? {}).map(([k, v]) => [k, msg(v, lang)])));
        if (res.message) toast({ tone: "error", message: msg(res.message, lang) });
        return;
      }
      setDone(true);
    });
  }

  if (done) {
    return (
      <div className="glass glass-strong rounded-xl p-8 text-center">
        <CheckCircle2 aria-hidden className="mx-auto size-12 text-success" />
        <h2 className="mt-4 text-2xl font-extrabold">{t("Application sent", "تم إرسال طلبك")}</h2>
        <p className="mt-2 text-ink-700">
          {t(
            `Thanks for applying for ${title}. We've emailed you a copy, and HR will be in touch if it's a match.`,
            `شكرًا لتقديمك على وظيفة ${title}. أرسلنا لك نسخة على بريدك، وسيتواصل معك فريق الموارد البشرية إن كنت مناسبًا.`,
          )}
        </p>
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
      <h2 className="text-2xl font-extrabold">{t("Apply for this role", "قدّم على هذه الوظيفة")}</h2>
      <TextField label={t("Full name", "الاسم الكامل")} value={name} onChange={setName} autoComplete="name" error={errors.name} />
      <TextField label={t("Email", "البريد الإلكتروني")} type="email" value={email} onChange={setEmail} autoComplete="email" error={errors.email} />
      <PhoneField label={t("Phone (optional)", "الهاتف (اختياري)")} value={phone} onChange={setPhone} error={errors.phone} />
      <div>
        <span className="mb-1.5 block text-sm font-semibold">{t("CV (PDF, up to 5 MB)", "السيرة الذاتية (PDF، حتى 5 ميغابايت)")}</span>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className={cn(
            "flex w-full items-center gap-3 rounded-md border-2 border-dashed px-4 py-5 text-start transition-colors hover:border-sky-500 hover:bg-sky-50",
            errors.cv ? "border-error" : "border-ink-300",
          )}
        >
          <FileUp aria-hidden className="size-6 shrink-0 text-sky-600" />
          <span className="min-w-0">
            <span className="block truncate font-bold">{file ? file.name : t("Choose a PDF", "اختر ملف PDF")}</span>
            <span className="block text-sm text-ink-600">{file ? `${(file.size / 1024 / 1024).toFixed(1)} ${t("MB", "ميغابايت")}` : t("Choose the file from your device", "اختر الملف من جهازك")}</span>
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          aria-label={t("CV file", "ملف السيرة الذاتية")}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setErrors((x) => ({ ...x, cv: "" }));
          }}
        />
        <ErrorText>{errors.cv}</ErrorText>
      </div>
      <TextArea label={t("Anything you'd like us to know (optional)", "أي شيء تود أن نعرفه (اختياري)")} value={note} onChange={setNote} rows={4} maxLength={3000} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="sr-only" />
      <Button type="submit" variant="primary" size="lg" isPending={pending}>
        {t("Send application", "أرسل الطلب")}
      </Button>
      <p className="text-sm text-ink-600">
        {t(
          "We use your details only to assess this application. See the privacy policy in the footer.",
          "نستخدم بياناتك لتقييم هذا الطلب فقط. راجع سياسة الخصوصية في أسفل الصفحة.",
        )}
      </p>
    </form>
  );
}
