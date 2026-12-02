"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/site/link";
import { Check, Globe, Mail, UserRound } from "@vizamore/ui/icons";
import { Button, GlassDialog, OtpInput, SearchSelect, SplitFlap, TextField, buttonClass, useToast } from "@vizamore/ui";
import { resendCode, startSignup, verifyCode } from "@/lib/actions/account";
import type { EnquiryResult } from "@/lib/actions/enquiry";
import { nationalitySections } from "@/lib/options";
import { Chibi } from "@/components/chibi";
import { site } from "@/config/site";
import { useLang, useTr } from "@/i18n/client";
import { msg } from "@/i18n/data";
import { downloadEnquiryReceipt, type ReceiptRow } from "./receipt";

type Ok = Extract<EnquiryResult, { ok: true }>;
type Step = "sent" | "code" | "done";

/**
 * After an enquiry: confirm it with its reference, then offer an account to
 * track it (name, email, nationality, then a 6-digit code by email).
 */
export function EnquiryFlowDialog({ result, phone, rows, onClose }: { result: Ok | null; phone: string; rows: ReceiptRow[]; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const t = useTr();
  const lang = useLang();
  const [step, setStep] = useState<Step>("sent");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nationality, setNationality] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [challenge, setChallenge] = useState<{ id: string; email: string } | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [doneName, setDoneName] = useState("");
  const [pending, start] = useTransition();

  useEffect(() => {
    if (result) {
      setStep("sent");
      setErrors({});
      setCode("");
      setCodeError(null);
      setChallenge(null);
    }
  }, [result]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  function sendCode() {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = msg("Enter your full name.", lang);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) errs.email = msg("Enter a valid email address.", lang);
    if (!nationality) errs.nationality = msg("Pick your nationality.", lang);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    start(async () => {
      const res = await startSignup({ name, email, nationality, leadId: result?.leadId || undefined });
      if (!res.ok) {
        if (res.errors) setErrors(Object.fromEntries(Object.entries(res.errors).map(([k, v]) => [k, msg(v, lang)])));
        if (res.message) toast({ tone: "error", message: msg(res.message, lang) });
        return;
      }
      setChallenge({ id: res.challengeId, email: res.email });
      setResendIn(res.resendAfter);
      setStep("code");
    });
  }

  function confirm(value = code) {
    if (!challenge || value.length !== 6) return;
    start(async () => {
      const res = await verifyCode(challenge.id, value);
      if (!res.ok) {
        setCodeError(msg(res.message, lang));
        setCode("");
        return;
      }
      setDoneName(res.name.split(" ")[0] ?? res.name);
      setStep("done");
      router.refresh();
    });
  }

  function resend() {
    if (!challenge || resendIn > 0) return;
    start(async () => {
      const res = await resendCode(challenge.id);
      if (!res.ok) {
        toast({ tone: "error", message: res.message ? msg(res.message, lang) : t("Couldn't send a new code.", "تعذّر إرسال رمز جديد.") });
        if (res.retryAfter) setResendIn(res.retryAfter);
        return;
      }
      setChallenge({ id: res.challengeId, email: res.email });
      setResendIn(res.resendAfter);
      setCode("");
      setCodeError(null);
      toast({ tone: "success", message: t(`New code sent to ${res.email}.`, `أرسلنا رمزًا جديدًا إلى ${res.email}.`) });
    });
  }

  const open = !!result;

  // Closing before sign-up is done: they still get their confirmation, as an image.
  const dismiss = () => {
    if (result && step !== "done") {
      void downloadEnquiryReceipt({ ref: result.ref, summary: result.summary, phone, rows, siteHost: new URL(site.url).host, lang }).catch(() => undefined);
    }
    onClose();
  };
  const firstName = result?.customerName?.split(" ")[0];

  // Left panel on desktop, top block on phones: the enquiry is safe, here's the reference.
  const receipt = result ? (
    <div className="relative flex h-full flex-col overflow-hidden rounded-lg bg-[linear-gradient(160deg,var(--color-sky-100),var(--color-sky-200))] p-5 sm:p-6">
      <span aria-hidden className="grid size-12 place-items-center rounded-full bg-sky-600 text-snow shadow-[0_8px_20px_-10px_rgba(5,147,198,0.8)]">
        <Check className="size-6" />
      </span>
      <h2 className="mt-4 text-[1.7rem] font-extrabold leading-tight">
        {t("Thanks, we have your", "شكرًا، وصلنا")} <span className="charm text-sky-700">{t("enquiry", "طلبك")}</span>
      </h2>
      <p className="mt-2 text-ink-800">
        {t("A consultant will call you on", "سيتصل بك مستشار على")} <span dir="ltr" className="whitespace-nowrap font-data font-semibold text-deep">{phone}</span>
        {t(". Nothing else to do.", ". لا شيء آخر عليك فعله.")}
      </p>
      <div className="mt-5 rounded-md bg-deep px-4 py-3 text-snow">
        <span className="block text-xs font-semibold text-ink-300">{t("Your reference", "رقمك المرجعي")}</span>
        <SplitFlap text={result.ref} className="mt-1 text-xl font-semibold tracking-[0.08em]" />
      </div>
      {result.summary ? <p className="mt-2.5 text-sm text-ink-700">{result.summary}</p> : null}
      <Chibi n="006" width={92} className="mt-auto hidden self-end pt-4 sm:block" />
    </div>
  ) : null;

  return (
    <GlassDialog isOpen={open} onOpenChange={(o) => !o && dismiss()} title={t("Enquiry sent", "تم إرسال الطلب")} hideTitle size={result && !result.signedIn && step === "sent" ? "xl" : "md"}>
      {result && step === "sent" ? (
        result.signedIn ? (
          <div className="grid gap-5">
            {receipt}
            <p className="flex items-center gap-2 font-semibold text-success">
              <Check aria-hidden className="size-5" /> {t("Added to your account", "أضفناه إلى حسابك")}{firstName ? `${t(", ", "، ")}${firstName}` : ""}.
            </p>
            <Link href="/account" className={buttonClass("primary", "lg", "w-full")} onClick={onClose}>
              {t("See my enquiries", "اعرض طلباتي")}
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-[0.92fr_1.08fr] md:gap-8">
            {receipt}
            <div className="flex flex-col md:py-2">
              <h3 className="text-[1.45rem] font-extrabold leading-tight">
                {t("Follow it", "تابعه")} <span className="charm text-sky-700">{t("online", "أونلاين")}</span>
              </h3>
              <p className="mt-2 text-ink-700">
                {t(
                  "Optional. Add your name and email and you'll see each update from your consultant in one place.",
                  "اختياري. أضف اسمك وبريدك الإلكتروني لترى كل تحديث من مستشارك في مكان واحد.",
                )}
              </p>
              <div className="mt-5 divide-y divide-ink-200/80 rounded-lg bg-white/70 px-1 shadow-[inset_0_0_0_1px_rgba(10,30,43,0.06)]">
                <TextField appearance="cell" icon={<UserRound />} label={t("Your name", "اسمك")} placeholder={t("As on your passport", "كما في جواز سفرك")} value={name} onChange={setName} autoComplete="name" error={errors.name} />
                <TextField appearance="cell" icon={<Mail />} label={t("Email", "البريد الإلكتروني")} type="email" inputMode="email" placeholder="you@example.com" value={email} onChange={setEmail} autoComplete="email" error={errors.email} />
                <SearchSelect
                  appearance="cell"
                  icon={<Globe />}
                  label={t("Nationality", "الجنسية")}
                  placeholder={t("Pick your nationality", "اختر جنسيتك")}
                  searchPlaceholder={t("Search nationalities", "ابحث عن جنسية")}
                  sections={nationalitySections(lang)}
                  value={nationality}
                  onChange={setNationality}
                  error={errors.nationality}
                />
              </div>
              <p className="mt-3 text-sm text-ink-600">{t("We'll email a 6-digit code to confirm it's you. No password.", "سنرسل رمزًا من 6 أرقام إلى بريدك للتأكد من هويتك. بلا كلمة مرور.")}</p>
              <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row-reverse sm:items-center">
                <Button variant="primary" size="lg" isPending={pending} onPress={sendCode} className="sm:flex-1">
                  {t("Email me a code", "أرسل لي رمزًا")}
                </Button>
                <Button variant="ghost" size="lg" onPress={dismiss}>
                  {t("Maybe later", "لاحقًا")}
                </Button>
              </div>
            </div>
          </div>
        )
      ) : null}

      {result && step === "code" && challenge ? (
        <div className="text-center">
          <span aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-sky-100 text-sky-700">
            <Mail className="size-7" />
          </span>
          <h2 className="mt-4 text-[1.7rem] font-extrabold leading-tight">{t("Check your email", "راجع بريدك الإلكتروني")}</h2>
          <p className="mx-auto mt-2 max-w-[36ch] text-ink-700">
            {t("We sent a 6-digit code to", "أرسلنا رمزًا من 6 أرقام إلى")} <strong className="text-deep">{challenge.email}</strong>
            {t(". It works for 10 minutes.", ". الرمز صالح لمدة 10 دقائق.")}
          </p>
          <div className="mt-6 flex justify-center">
            <OtpInput
              value={code}
              autoFocus
              invalid={!!codeError}
              disabled={pending}
              onChange={(v) => {
                setCode(v);
                setCodeError(null);
                if (v.length === 6) confirm(v);
              }}
            />
          </div>
          {codeError ? (
            <p role="alert" className="mt-2 text-sm font-semibold text-error">
              {codeError}
            </p>
          ) : null}
          <Button variant="primary" size="lg" className="mt-6 w-full" isPending={pending} isDisabled={code.length !== 6} onPress={() => confirm()}>
            {t("Confirm", "تأكيد")}
          </Button>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <button type="button" className="link" onClick={() => setStep("sent")}>
              {t("Change email", "غيّر البريد")}
            </button>
            <button type="button" disabled={resendIn > 0 || pending} onClick={resend} className="link disabled:text-ink-500 disabled:no-underline">
              {resendIn > 0 ? <>{t("Send a new code in", "اطلب رمزًا جديدًا بعد")} <span className="font-data">{resendIn}{t("s", " ث")}</span></> : t("Send a new code", "اطلب رمزًا جديدًا")}
            </button>
          </div>
        </div>
      ) : null}

      {result && step === "done" ? (
        <div className="text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-success-bg text-success">
            <Check aria-hidden className="size-8" />
          </div>
          <h2 className="mt-4 text-[1.75rem] font-extrabold">{t("You're all set,", "كل شيء جاهز يا")} {doneName}</h2>
          <p className="mt-2 text-ink-700">{t("Your enquiry is in your account. We'll email you when it moves.", "طلبك في حسابك الآن. سنراسلك عند كل تحديث.")}</p>
          <Link href="/account" onClick={onClose} className={buttonClass("primary", "lg", "mt-6 w-full")}>
            {t("Go to my account", "اذهب إلى حسابي")}
          </Link>
        </div>
      ) : null}
    </GlassDialog>
  );
}
