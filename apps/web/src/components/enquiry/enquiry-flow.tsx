"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Globe, Mail, UserRound } from "@vizamore/ui/icons";
import { Button, GlassDialog, OtpInput, SearchSelect, SplitFlap, TextField, buttonClass, useToast } from "@vizamore/ui";
import { resendCode, startSignup, verifyCode } from "@/lib/actions/account";
import type { EnquiryResult } from "@/lib/actions/enquiry";
import { nationalitySections } from "@/lib/options";
import { Chibi } from "@/components/chibi";
import { site } from "@/config/site";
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
    if (name.trim().length < 2) errs.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) errs.email = "Enter a valid email address.";
    if (!nationality) errs.nationality = "Pick your nationality.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    start(async () => {
      const res = await startSignup({ name, email, nationality, leadId: result?.leadId || undefined });
      if (!res.ok) {
        if (res.errors) setErrors(res.errors);
        if (res.message) toast({ tone: "error", message: res.message });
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
        setCodeError(res.message);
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
        toast({ tone: "error", message: res.message ?? "Couldn't send a new code." });
        if (res.retryAfter) setResendIn(res.retryAfter);
        return;
      }
      setChallenge({ id: res.challengeId, email: res.email });
      setResendIn(res.resendAfter);
      setCode("");
      setCodeError(null);
      toast({ tone: "success", message: `New code sent to ${res.email}.` });
    });
  }

  const open = !!result;

  // Closing before sign-up is done: they still get their confirmation, as an image.
  const dismiss = () => {
    if (result && step !== "done") {
      void downloadEnquiryReceipt({ ref: result.ref, summary: result.summary, phone, rows, siteHost: new URL(site.url).host }).catch(() => undefined);
    }
    onClose();
  };
  const firstName = result?.customerName?.split(" ")[0];

  // Left panel on desktop, top block on phones: the enquiry is safe, here's the reference.
  const receipt = result ? (
    <div className="relative flex h-full flex-col overflow-hidden rounded-lg bg-[linear-gradient(160deg,var(--color-sky-100),var(--color-sky-200))] p-5 sm:p-6">
      <span aria-hidden className="grid size-12 place-items-center rounded-full bg-coral-500 text-deep shadow-[0_8px_20px_-10px_rgba(253,97,75,0.8)]">
        <Check className="size-6" />
      </span>
      <h2 className="mt-4 text-[1.7rem] font-extrabold leading-tight">
        Thanks, we have your <span className="charm text-coral-700">enquiry</span>
      </h2>
      <p className="mt-2 text-ink-800">
        A consultant will call you on <span className="whitespace-nowrap font-data font-semibold text-deep">{phone}</span>. Nothing else to do.
      </p>
      <div className="mt-5 rounded-md bg-deep px-4 py-3 text-snow">
        <span className="block text-xs font-semibold text-ink-300">Your reference</span>
        <SplitFlap text={result.ref} className="mt-1 text-xl font-semibold tracking-[0.08em]" />
      </div>
      {result.summary ? <p className="mt-2.5 text-sm text-ink-700">{result.summary}</p> : null}
      <Chibi n="006" width={92} className="mt-auto hidden self-end pt-4 sm:block" />
    </div>
  ) : null;

  return (
    <GlassDialog isOpen={open} onOpenChange={(o) => !o && dismiss()} title="Enquiry sent" hideTitle size={result && !result.signedIn && step === "sent" ? "xl" : "md"}>
      {result && step === "sent" ? (
        result.signedIn ? (
          <div className="grid gap-5">
            {receipt}
            <p className="flex items-center gap-2 font-semibold text-success">
              <Check aria-hidden className="size-5" /> Added to your account{firstName ? `, ${firstName}` : ""}.
            </p>
            <Link href="/account" className={buttonClass("primary", "lg", "w-full")} onClick={onClose}>
              See my enquiries
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-[0.92fr_1.08fr] md:gap-8">
            {receipt}
            <div className="flex flex-col md:py-2">
              <h3 className="text-[1.45rem] font-extrabold leading-tight">
                Follow it <span className="charm text-sky-700">online</span>
              </h3>
              <p className="mt-2 text-ink-700">
                Optional. Add your name and email and you&apos;ll see each update from your consultant in one place.
              </p>
              <div className="mt-5 divide-y divide-ink-200/80 rounded-lg bg-white/70 px-1 shadow-[inset_0_0_0_1px_rgba(10,30,43,0.06)]">
                <TextField appearance="cell" icon={<UserRound />} label="Your name" placeholder="As on your passport" value={name} onChange={setName} autoComplete="name" error={errors.name} />
                <TextField appearance="cell" icon={<Mail />} label="Email" type="email" inputMode="email" placeholder="you@example.com" value={email} onChange={setEmail} autoComplete="email" error={errors.email} />
                <SearchSelect
                  appearance="cell"
                  icon={<Globe />}
                  label="Nationality"
                  placeholder="Pick your nationality"
                  searchPlaceholder="Search nationalities"
                  sections={nationalitySections}
                  value={nationality}
                  onChange={setNationality}
                  error={errors.nationality}
                />
              </div>
              <p className="mt-3 text-sm text-ink-600">We&apos;ll email a 6-digit code to confirm it&apos;s you. No password.</p>
              <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row-reverse sm:items-center">
                <Button variant="primary" size="lg" isPending={pending} onPress={sendCode} className="sm:flex-1">
                  Email me a code
                </Button>
                <Button variant="ghost" size="lg" onPress={dismiss}>
                  Maybe later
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
          <h2 className="mt-4 text-[1.7rem] font-extrabold leading-tight">Check your email</h2>
          <p className="mx-auto mt-2 max-w-[36ch] text-ink-700">
            We sent a 6-digit code to <strong className="text-deep">{challenge.email}</strong>. It works for 10 minutes.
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
            Confirm
          </Button>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <button type="button" className="link" onClick={() => setStep("sent")}>
              Change email
            </button>
            <button type="button" disabled={resendIn > 0 || pending} onClick={resend} className="link disabled:text-ink-500 disabled:no-underline">
              {resendIn > 0 ? <>Send a new code in <span className="font-data">{resendIn}s</span></> : "Send a new code"}
            </button>
          </div>
        </div>
      ) : null}

      {result && step === "done" ? (
        <div className="text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-success-bg text-success">
            <Check aria-hidden className="size-8" />
          </div>
          <h2 className="mt-4 text-[1.75rem] font-extrabold">You&apos;re all set, {doneName}</h2>
          <p className="mt-2 text-ink-700">Your enquiry is in your account. We&apos;ll email you when it moves.</p>
          <Link href="/account" onClick={onClose} className={buttonClass("primary", "lg", "mt-6 w-full")}>
            Go to my account
          </Link>
        </div>
      ) : null}
    </GlassDialog>
  );
}
