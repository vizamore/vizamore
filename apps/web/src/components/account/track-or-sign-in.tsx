"use client";

import Link from "@/components/site/link";
import { useTr } from "@/i18n/client";
import { TrackSwitcher } from "./track-switcher";

/**
 * One page, one form for both ways in: the reference and phone number from an
 * enquiry, or an email code for people who signed up. Used by /track and
 * /account/sign-in; both open on Email.
 */
export function TrackOrSignIn({ initial = "email" }: { initial?: "phone" | "email" }) {
  const t = useTr();
  return (
    <section className="container-vz grid items-start gap-10 pb-28 pt-28 sm:pt-32 lg:grid-cols-[1fr_30rem] lg:pt-40">
      <div>
        <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">
          {t("Track your", "تابع")} <span className="charm text-sky-700">{t("enquiry", "طلبك")}</span>
        </h1>
        <ul className="mt-5 grid max-w-[52ch] gap-3 text-lg leading-relaxed text-ink-700">
          <li>{t("Already signed up? Sign in with your email and we'll send you a code.", "مسجّل لدينا؟ سجّل الدخول ببريدك الإلكتروني وسنرسل لك رمزًا.")}</li>
          <li>
            {t(
              "Remember the reference and the phone number you gave us? Switch to Reference and phone and track it with those.",
              "تتذكر الرقم المرجعي ورقم الهاتف الذي أعطيتنا إياه؟ انتقل إلى خيار الرقم المرجعي والهاتف وتابع طلبك بهما.",
            )}
          </li>
          <li>
            {t("Haven't sent an enquiry yet?", "لم ترسل طلبًا بعد؟")}{" "}
            <Link href="/" className="link font-bold">
              {t("Place one first", "أرسل طلبًا أولًا")}
            </Link>
            {t(", then come back here.", "، ثم عد إلى هنا.")}
          </li>
        </ul>
      </div>
      <TrackSwitcher initial={initial} />
    </section>
  );
}
