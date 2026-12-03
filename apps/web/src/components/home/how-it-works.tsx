"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { RevealText, Reveal } from "@vizamore/ui";
import { useTr } from "@/i18n/client";

/**
 * Where each stop sits on the desktop route, as a share of the route band's
 * height (0 is the top). The line climbs overall and leaves past the last stop.
 */
const STOP_HEIGHTS = [0.8, 0.38, 0.62, 0.3];
const TAKE_OFF = 0.06;

type Pt = [number, number];

/** A smooth line through every point (Catmull-Rom turned into cubic Béziers). */
function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return "";
  const at = (i: number): Pt => pts[Math.max(0, Math.min(pts.length - 1, i))]!;
  const f = (n: number) => n.toFixed(1);
  let d = `M ${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/**
 * The route from enquiry to departure, drawn as the brand's dotted flight
 * path. On desktop each step's dot is a stop on the line: the dots sit at
 * different heights and the line is drawn through their measured centres, so
 * it stays on them at every width and runs right to left on Arabic pages.
 */
export function HowItWorks() {
  const t = useTr();
  const band = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const [route, setRoute] = useState({ d: "", w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = band.current;
    if (!el) return;
    const draw = () => {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return; // hidden below lg
      const pts: Pt[] = dots.current.flatMap((dot) => {
        if (!dot) return [];
        const r = dot.getBoundingClientRect();
        return [[r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top] as Pt];
      });
      if (pts.length < 2) return;
      // After the last stop the line keeps going to the far edge and climbs away.
      const rtl = getComputedStyle(el).direction === "rtl";
      pts.push([rtl ? 12 : box.width - 12, box.height * TAKE_OFF]);
      setRoute({ d: smoothPath(pts), w: box.width, h: box.height });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    // Fonts settling can move the columns; redraw once they are in.
    document.fonts?.ready.then(draw).catch(() => {});
    return () => ro.disconnect();
  }, []);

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

        <div className="relative mt-[clamp(1.5rem,5svh,3.5rem)] [--route:clamp(96px,15svh,140px)]">
          {/* desktop: one continuous dotted line through the four stops, wiping in from the start side */}
          <div ref={band} aria-hidden className="absolute inset-x-0 top-0 hidden h-(--route) lg:block">
            <Reveal effect="clip" className="size-full">
              <svg viewBox={`0 0 ${route.w || 1} ${route.h || 1}`} className="size-full overflow-visible">
                {route.d ? (
                  <path
                    d={route.d}
                    fill="none"
                    stroke="var(--color-sky-500)"
                    strokeWidth="4.5"
                    strokeDasharray="0.1 13"
                    strokeLinecap="round"
                  />
                ) : null}
              </svg>
            </Reveal>
          </div>
          <ol className="relative grid gap-[clamp(1.25rem,4svh,2.5rem)] lg:grid-cols-4 lg:gap-8 lg:pt-[calc(var(--route)+1.25rem)]">
            {steps.map((s, i) => (
              <li key={s.code} className="relative ps-16 lg:ps-0">
                {/* phone: vertical dotted line */}
                {i < steps.length - 1 ? (
                  <span aria-hidden className="absolute bottom-[-2.5rem] start-[20px] top-12 w-0 border-s-4 border-dotted border-sky-400 lg:hidden" />
                ) : null}
                {/* phone: numbered badge; desktop: a stop raised onto the route above the text */}
                <span
                  ref={(el) => {
                    dots.current[i] = el;
                  }}
                  aria-hidden
                  style={{ "--stop": STOP_HEIGHTS[i] } as CSSProperties}
                  className="absolute start-0 top-0 grid size-11 place-items-center rounded-full bg-sky-600 font-data text-sm font-semibold text-snow lg:top-[calc(var(--route)*var(--stop)-var(--route)-1.25rem-8px)] lg:block lg:size-4 lg:bg-sky-500 lg:shadow-[0_0_0_5px_var(--color-sky-100)]"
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
