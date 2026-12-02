"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, OtpInput, TextField, useToast } from "@vizamore/ui";
import { AtSign } from "@vizamore/ui/icons";
import { resendCode, startSignin, verifyCode } from "@/lib/actions/account";
import { useLang, useLocalePath, useTr } from "@/i18n/client";
import { msg } from "@/i18n/data";

export function SignInForm({ bare = false }: { bare?: boolean } = {}) {
  const router = useRouter();
  const toast = useToast();
  const t = useTr();
  const lang = useLang();
  const to = useLocalePath();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [challenge, setChallenge] = useState<{ id: string; email: string } | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  function send(typed = email) {
    const value = typed.trim();
    if (value !== email) setEmail(value);
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setEmailError(msg("Enter a valid email address.", lang));
      return;
    }
    start(async () => {
      const res = await startSignin({ email: value });
      if (!res.ok) {
        if (res.errors?.email) setEmailError(msg(res.errors.email, lang));
        if (res.message) toast({ tone: "error", message: msg(res.message, lang) });
        return;
      }
      setChallenge({ id: res.challengeId, email: res.email });
      setResendIn(res.resendAfter);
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
      router.replace(to("/account"));
      router.refresh();
    });
  }

  function resend() {
    if (!challenge || resendIn > 0) return;
    start(async () => {
      const res = await resendCode(challenge.id);
      if (!res.ok) {
        toast({ tone: "error", message: res.message ? msg(res.message, lang) : t("Couldn't send a new code.", "تعذّر إرسال رمز جديد.") });
        return;
      }
      setChallenge({ id: res.challengeId, email: res.email });
      setResendIn(res.resendAfter);
      setCode("");
      setCodeError(null);
    });
  }

  return (
    <div className={bare ? "" : "glass glass-strong rounded-xl p-6 sm:p-8"}>
      {!challenge ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            // Read the field itself: anything typed before hydration is in the
            // input but not yet in state.
            const typed = new FormData(e.currentTarget).get("email");
            send(typeof typed === "string" && typed ? typed : email);
          }}
          className="grid gap-5"
        >
          {/* Inside the track card the field matches the reference/phone cells, so switching tabs keeps one look. */}
          <div className={bare ? "rounded-lg bg-white/70 px-1 shadow-[inset_0_0_0_1px_rgba(10,30,43,0.06)]" : undefined}>
            <TextField
              appearance={bare ? "cell" : "boxed"}
              icon={<AtSign />}
              label={t("Email", "البريد الإلكتروني")}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={bare ? "you@example.com" : undefined}
              value={email}
              onChange={(v) => { setEmail(v); setEmailError(undefined); }}
              error={emailError}
            />
          </div>
          <Button type="submit" variant="primary" size="lg" isPending={pending}>
            {t("Email me a code", "أرسل لي رمزًا")}
          </Button>
          <p className="text-sm text-ink-600">{t("We'll email you a 6-digit code. No password.", "سنرسل إلى بريدك رمزًا من 6 أرقام. بلا كلمة مرور.")}</p>
        </form>
      ) : (
        <div>
          <h2 className="text-2xl font-extrabold">{t("Check your email", "راجع بريدك الإلكتروني")}</h2>
          <p className="mt-2 text-ink-700">
            {t("If", "إذا كان للبريد")} <strong className="text-deep">{challenge.email}</strong>{" "}
            {t("has an account, we've sent it a 6-digit code. It works for 10 minutes.", "حساب لدينا، فقد أرسلنا إليه رمزًا من 6 أرقام صالحًا لمدة 10 دقائق.")}
          </p>
          <div className="mt-6">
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
            {codeError ? (
              <p role="alert" className="mt-2 text-sm font-semibold text-error">
                {codeError}
              </p>
            ) : null}
          </div>
          <Button variant="primary" size="lg" className="mt-6 w-full" isPending={pending} isDisabled={code.length !== 6} onPress={() => confirm()}>
            {t("Sign in", "تسجيل الدخول")}
          </Button>
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
            <button type="button" className="link" onClick={() => setChallenge(null)}>
              {t("Use another email", "استخدم بريدًا آخر")}
            </button>
            <button type="button" disabled={resendIn > 0 || pending} onClick={resend} className="link disabled:text-ink-500 disabled:no-underline">
              {resendIn > 0 ? <>{t("Send a new code in", "اطلب رمزًا جديدًا بعد")} <span className="font-data">{resendIn}{t("s", " ث")}</span></> : t("Send a new code", "اطلب رمزًا جديدًا")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
