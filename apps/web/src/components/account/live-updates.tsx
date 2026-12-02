"use client";

import { useEffect, useState } from "react";
import { Button, useToast } from "@vizamore/ui";
import { Info, Phone, X } from "@vizamore/ui/icons";
import { savePushSubscription } from "@/lib/actions/push";
import { useTr } from "@/i18n/client";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const HIDE_KEY = "vz:live-updates-hidden";
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function b64ToBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/**
 * Shown on phones once someone is signed in: turn on notifications and add
 * Vizamore to the home screen, so status changes and consultant messages
 * arrive as they happen. Dismissal is remembered for two weeks.
 */
export function LiveUpdatesPrompt() {
  const toast = useToast();
  const t = useTr();
  const [show, setShow] = useState(false);
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/sw.js`).catch(() => undefined);
    const phone = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const perm = "Notification" in window ? Notification.permission : "unsupported";
    let hidden = false;
    try {
      const until = Number(localStorage.getItem(HIDE_KEY) ?? 0);
      hidden = until > Date.now();
    } catch {
      hidden = false;
    }
    setStandalone(isStandalone);
    setPermission(perm);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setShow(phone && !hidden && (perm !== "granted" || !isStandalone));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!show) return null;

  async function enableNotifications() {
    if (!("Notification" in window)) return;
    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") {
        toast({ tone: "info", message: t("Notifications stay off. You can still check this page or your email.", "الإشعارات متوقفة. يمكنك متابعة هذه الصفحة أو بريدك.") });
        return;
      }
      if (VAPID && "serviceWorker" in navigator && "PushManager" in window) {
        const reg = await navigator.serviceWorker.ready;
        const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID) }));
        await savePushSubscription(sub.toJSON());
      }
      toast({ tone: "success", message: t("Done. We'll let you know as soon as your status changes.", "تم. سنخبرك فور تغيّر حالة طلبك.") });
    } catch {
      toast({ tone: "error", message: t("Couldn't turn on notifications on this device.", "تعذّر تفعيل الإشعارات على هذا الجهاز.") });
    } finally {
      setBusy(false);
    }
  }

  async function install() {
    if (!installEvt) return;
    await installEvt.prompt();
    const choice = await installEvt.userChoice;
    if (choice.outcome === "accepted") setStandalone(true);
    setInstallEvt(null);
  }

  function dismiss() {
    try {
      localStorage.setItem(HIDE_KEY, String(Date.now() + 14 * 24 * 3600 * 1000));
    } catch {
      // private mode: it simply shows again next time
    }
    setShow(false);
  }

  return (
    <aside aria-label={t("Live updates", "تحديثات مباشرة")} className="relative mb-8 overflow-hidden rounded-xl bg-[linear-gradient(160deg,var(--color-sky-100),var(--color-sky-200))] p-5 shadow-md">
      <button type="button" onClick={dismiss} aria-label={t("Not now", "ليس الآن")} className="absolute end-2 top-2 grid size-11 place-items-center rounded-full text-ink-700 hover:bg-white/60">
        <X aria-hidden className="size-5" />
      </button>
      <span aria-hidden className="grid size-11 place-items-center rounded-full bg-sky-600 text-snow">
        <Phone className="size-5" />
      </span>
      <h2 className="mt-3 pe-10 text-xl font-extrabold leading-snug">{t("Live updates on your application", "تحديثات مباشرة لطلبك")}</h2>
      <p className="mt-1 text-ink-800">
        {t(
          "Turn on notifications to hear the moment your status changes or your consultant writes. Add Vizamore to your home screen to open it like an app.",
          "فعّل الإشعارات لتعرف فور تغيّر حالة طلبك أو عند رسالة من مستشارك. أضف فيزامور إلى شاشتك الرئيسية لتفتحه كتطبيق.",
        )}
      </p>
      <div className="mt-4 grid gap-2">
        {permission === "default" ? (
          <Button variant="primary" size="lg" isPending={busy} onPress={enableNotifications} className="w-full">
            {t("Turn on notifications", "فعّل الإشعارات")}
          </Button>
        ) : null}
        {!standalone && installEvt ? (
          <Button variant="secondary" size="lg" onPress={install} className="w-full">
            {t("Add to home screen", "أضف إلى الشاشة الرئيسية")}
          </Button>
        ) : null}
      </div>
      {!standalone && !installEvt && ios ? (
        <p className="mt-3 flex items-start gap-2 text-sm text-ink-800">
          <Info aria-hidden className="mt-[3px] size-4 shrink-0 text-sky-700" />
          {t(
            "On iPhone: tap Share, then Add to Home Screen. Open Vizamore from there to turn on notifications.",
            "على آيفون: اضغط مشاركة، ثم إضافة إلى الشاشة الرئيسية. افتح فيزامور من هناك لتفعيل الإشعارات.",
          )}
        </p>
      ) : null}
      {permission === "denied" ? (
        <p className="mt-3 text-sm text-ink-800">
          {t("Notifications are blocked for this site. You can allow them in your browser settings.", "الإشعارات محظورة لهذا الموقع. يمكنك السماح بها من إعدادات المتصفح.")}
        </p>
      ) : null}
    </aside>
  );
}
