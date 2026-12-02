"use client";

import { RevealText, Reveal } from "@vizamore/ui";
import { useTr } from "@/i18n/client";

/**
 * The route from enquiry to departure, drawn as the brand's dotted flight
 * path. One continuous line, each step a stop on it.
 */
export function HowItWorks() {
  const t = useTr();
  const steps = [
    {
      code: "SEND",
      title: t("Send one short enquiry", "أرسل طلبًا قصيرًا واحدًا"),
      body: t(
        "Pick visas, tours or flights, hotels and insurance. Three or four fields and your phone number.",
        "اختر التأشيرات أو الرحلات أو الطيران والفنادق والتأمين. ثلاثة أو أربعة حقول ورقم هاتفك.",
      ),
    },
    {
      code: "CALL",
      title: t("A consultant calls you", "يتصل بك مستشار"),
      body: t(
        "They ask the questions a form can't: your passport, your dates, what the trip is for.",
        "يسألك ما لا يسأله نموذج: جواز سفرك، وتواريخك، والغرض من الرحلة.",
      ),
    },
    {
      code: "PREP",
      title: t("We prepare everything", "نجهّز كل شيء"),
      body: t(
        "Document checklists, application forms, appointments, quotes and bookings. You check, we submit.",
        "قوائم المستندات، ونماذج الطلبات، والمواعيد، وعروض الأسعار، والحجوزات. تراجعها أنت، ونقدّمها نحن.",
      ),
    },
    {
      code: "TRACK",
      title: t("Track it in your account", "تابعه من حسابك"),
      body: t(
        "Every update from your consultant shows up online and in your inbox, until you're on your way.",
        "كل تحديث من مستشارك يظهر في حسابك وفي بريدك، حتى تبدأ رحلتك.",
      ),
    },
  ];
  return (
    <section aria-labelledby="how-title" className="section relative overflow-hidden">
      <div className="container-vz">
        <RevealText as="h2" className="h2 max-w-[20ch]">
          <span id="how-title">
            {t("From first message to", "من أول رسالة حتى")} <span className="charm normal-case text-sky-700">{t("Boarding pass", "بطاقة الصعود")}</span>
          </span>
        </RevealText>

        <div className="relative mt-[clamp(1.5rem,5svh,3.5rem)]">
          {/* desktop: one continuous dotted arc across the four stops, wiping in from the start side.
              Arabic mirrors it, so the line leaves the first stop on the right and travels left. */}
          <Reveal effect="clip" className="absolute inset-x-0 top-0 hidden h-[clamp(72px,13svh,120px)] lg:block">
            <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="size-full overflow-visible rtl:-scale-x-100">
              <path
                d="M 16 100 C 260 20, 520 120, 760 70 S 1080 24, 1188 36"
                fill="none"
                stroke="var(--color-sky-500)"
                strokeWidth="4.5"
                strokeDasharray="0.1 13"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </Reveal>
          <ol className="relative grid gap-[clamp(1.25rem,4svh,2.5rem)] lg:grid-cols-4 lg:gap-8 lg:pt-[clamp(84px,14.5svh,132px)]">
            {steps.map((s, i) => (
              <li key={s.code} className="relative ps-16 lg:ps-0">
                {/* phone: vertical dotted line */}
                {i < steps.length - 1 ? (
                  <span aria-hidden className="absolute bottom-[-2.5rem] start-[20px] top-12 w-0 border-s-4 border-dotted border-sky-400 lg:hidden" />
                ) : null}
                <span
                  aria-hidden
                  className="absolute start-0 top-0 grid size-11 place-items-center rounded-full bg-sky-600 font-data text-sm font-semibold text-snow lg:static lg:mb-5 lg:block lg:size-4 lg:rounded-full lg:bg-sky-500 lg:shadow-[0_0_0_5px_var(--color-sky-100)]"
                >
                  <span className="lg:hidden">{i + 1}</span>
                </span>
                <Reveal effect="rise" delay={i * 0.08}>
                  <h3 className="text-[1.4rem] font-extrabold leading-snug">{s.title}</h3>
                  <p className="mt-2 text-ink-600">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
