"use client";

// Review build only: the account and tracking pages rendered in the browser
// from the demo store, since a static host has no session or database.
import { useEffect, useState } from "react";
import Link from "@/components/site/link";
import { Info } from "@vizamore/ui/icons";
import { buttonClass } from "@vizamore/ui";
import { EnquiryBoard, type BoardLead } from "@/components/account/enquiry-board";
import { LiveUpdatesPrompt } from "@/components/account/live-updates";
import { CustomerConversation } from "@/components/conversation/customer-conversation";
import { DEMO_CODE, load, type DemoLead, type DemoState } from "./store";
import { useTr } from "@/i18n/client";

function toBoard(l: DemoLead, s: DemoState): BoardLead {
  return {
    id: l.id,
    ref: l.ref,
    service: l.service,
    summary: l.summary,
    dates: l.dates,
    details: l.details ?? null,
    from: l.from ?? null,
    to: l.to ?? null,
    status: l.status,
    consultant: "Aisha",
    createdAt: l.createdAt,
    updatedAt: l.createdAt,
    events: [{ id: `${l.id}-c`, type: "CREATED", body: null, data: null, by: null, at: l.createdAt }],
    messages: s.threads[`lead:${l.id}`] ?? [],
  };
}

function useDemo() {
  const [s, setS] = useState<DemoState | null>(null);
  useEffect(() => setS(load()), []);
  return s;
}

export function DemoAccount() {
  const s = useDemo();
  const t = useTr();
  if (!s) return <section className="container-vz min-h-[60vh] pt-40" />;
  if (!s.customer) {
    return (
      <section className="container-vz pb-28 pt-32 lg:pt-40">
        <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04]">{t("Your account", "حسابك")}</h1>
        <p className="lead mt-3">
          {t(
            `You're not signed in on this browser. Send an enquiry and create an account in the next step, or sign in with any email (the code is ${DEMO_CODE}).`,
            `لم تسجّل الدخول في هذا المتصفح. أرسل طلبًا وأنشئ حسابًا في الخطوة التالية، أو سجّل الدخول بأي بريد (الرمز ${DEMO_CODE}).`,
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/account/sign-in" className={buttonClass("primary", "lg")}>
            {t("Sign in", "تسجيل الدخول")}
          </Link>
          <Link href="/" className={buttonClass("secondary", "lg")}>
            {t("Get info on a trip", "اطلب معلومات عن رحلة")}
          </Link>
        </div>
      </section>
    );
  }
  const first = s.customer.name.split(" ")[0];
  return (
    <section className="container-vz pb-28 pt-28 sm:pt-32 lg:pt-36">
      <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">
        {t("Hi", "أهلًا")} {first}
      </h1>
      <p className="lead mt-3">
        {s.leads.length
          ? t(`You have ${s.leads.length} open ${s.leads.length === 1 ? "enquiry" : "enquiries"}.`, `لديك ${s.leads.length} من الطلبات المفتوحة.`)
          : t("Your enquiries will show up here.", "ستظهر طلباتك هنا.")}
      </p>
      <div className="mt-8 lg:hidden">
        <LiveUpdatesPrompt />
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>{s.leads.length ? <EnquiryBoard leads={s.leads.map((l) => toBoard(l, s))} /> : <p className="text-ink-700">{t("No enquiries from this browser yet.", "لا طلبات من هذا المتصفح بعد.")}</p>}</div>
        <aside id="messages" className="glass glass-strong h-fit rounded-xl p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">{t("Messages and documents", "الرسائل والمستندات")}</h2>
          <p className="mt-1 text-ink-700">{t("For anything not tied to one enquiry.", "لكل ما لا يخص طلبًا بعينه.")}</p>
          <CustomerConversation
            scope={{ kind: "profile" }}
            initial={s.threads.profile ?? []}
            label={t("Messages with Vizamore", "رسائلك مع فيزامور")}
            emptyText={t("Nothing here yet. Write to us and a (simulated) consultant replies.", "لا شيء هنا بعد. اكتب لنا وسيرد مستشار (محاكاة).")}
            className="mt-5"
          />
        </aside>
      </div>
    </section>
  );
}

export function DemoTrack() {
  const s = useDemo();
  const t = useTr();
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => setToken(new URLSearchParams(window.location.search).get("t")), []);
  if (!s) return <section className="container-vz min-h-[60vh] pt-40" />;
  const lead = s.leads.find((l) => l.token === token) ?? s.leads[0];
  if (!lead) {
    return (
      <section className="container-vz pb-28 pt-32 lg:pt-40">
        <h1 className="text-[clamp(2rem,1.3rem+2.6vw,3.4rem)] font-extrabold">{t("No enquiry here yet", "لا طلب هنا بعد")}</h1>
        <p className="lead mt-3">
          {t("Send an enquiry from the home page, then track it with its reference and phone number.", "أرسل طلبًا من الصفحة الرئيسية، ثم تابعه برقمه المرجعي ورقم هاتفك.")}
        </p>
      </section>
    );
  }
  return (
    <section className="container-vz pb-28 pt-28 sm:pt-32 lg:pt-36">
      <h1 className="text-[clamp(2rem,1.3rem+2.6vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
        {t("Your", "")} <span className="charm text-sky-700">{t("enquiry", "طلبك")}</span>
      </h1>
      <p className="lead mt-3">
        {t(
          "This page is private to you. Keep the link: it shows every update and lets you write to your consultant.",
          "هذه الصفحة خاصة بك. احتفظ بالرابط: يعرض كل تحديث ويتيح لك مراسلة مستشارك.",
        )}
      </p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_26rem]">
        <EnquiryBoard leads={[{ ...toBoard(lead, s), messages: undefined }]} />
        <aside className="glass glass-strong h-fit rounded-xl p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">{t("Messages and documents", "الرسائل والمستندات")}</h2>
          <CustomerConversation
            scope={{ kind: "lead", leadId: lead.id }}
            initial={s.threads[`lead:${lead.id}`] ?? []}
            label={t(`Messages about ${lead.ref}`, `رسائل حول ${lead.ref}`)}
            emptyText={t("No messages yet.", "لا رسائل بعد.")}
            className="mt-5"
          />
        </aside>
      </div>
    </section>
  );
}

/** A quiet note so reviewers know nothing is really sent. */
/**
 * The review build's note: a small tag in a corner that fades out once the
 * page scrolls and comes back at the top. It never takes a click.
 */
export function DemoBanner() {
  const t = useTr();
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const onScroll = () => setHidden(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <p
      aria-hidden={hidden || undefined}
      className={`pointer-events-none fixed end-4 top-[84px] z-[85] flex items-center gap-1.5 rounded-pill bg-deep/85 px-3 py-1.5 text-xs font-semibold text-snow shadow-md transition-[opacity,transform] duration-300 motion-reduce:transition-none lg:bottom-4 lg:end-5 lg:top-auto ${hidden ? "translate-y-1 opacity-0" : "opacity-100"}`}
    >
      <Info aria-hidden className="size-3.5 text-sky-300" />
      {t("Review build, nothing is sent. Code", "نسخة مراجعة، لا يُرسل شيء. الرمز")} <span className="font-data">{DEMO_CODE}</span>
    </p>
  );
}
