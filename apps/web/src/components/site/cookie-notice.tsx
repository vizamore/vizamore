"use client";

import { useEffect, useState } from "react";
import Link from "@/components/site/link";
import { useTr } from "@/i18n/client";

const KEY = "vz-cookie-notice";

/**
 * We only set essential cookies (the sign-in session), so there is nothing to
 * consent to. This line just says so, once.
 */
export function CookieNotice() {
  const t = useTr();
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  // Waits until the visitor scrolls past the first screen, so it never covers
  // the hero or the enquiry form.
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(KEY) === "1";
    } catch {
      seen = true;
    }
    if (seen) return;
    // Only below the first screen: back at the top, the hero and the enquiry
    // form stay clear (the notice returns on the next scroll until dismissed).
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show || dismissed) return null;
  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // storage blocked: hide for this view only
    }
    setDismissed(true);
  };
  return (
    <div role="region" aria-label={t("Cookies", "ملفات تعريف الارتباط")} className="fixed bottom-[calc(var(--tabbar-h)+12px)] start-4 end-4 z-40 sm:end-auto lg:bottom-6">
      <div className="glass glass-strong flex max-w-md items-center gap-3 rounded-lg py-2.5 ps-4 pe-2 text-sm">
        <p className="text-ink-700">
          {t("We only use essential cookies, to keep you signed in.", "نستخدم ملفات تعريف الارتباط الضرورية فقط، لتبقى مسجّل الدخول.")}{" "}
          <Link href="/cookies" className="link font-semibold">
            {t("Cookie policy", "سياسة ملفات تعريف الارتباط")}
          </Link>
        </p>
        <button type="button" onClick={dismiss} className="h-10 shrink-0 rounded-pill bg-deep px-4 font-bold text-snow hover:bg-ink-800">
          {t("OK", "حسنًا")}
        </button>
      </div>
    </div>
  );
}
