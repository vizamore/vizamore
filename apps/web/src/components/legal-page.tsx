"use client";

import type { ReactNode } from "react";
import { Info } from "@vizamore/ui/icons";
import { PageIntro } from "@/components/site/page-intro";
import { useLang, useTr } from "@/i18n/client";

const TITLES_AR: Record<string, string> = {
  "/privacy": "سياسة الخصوصية",
  "/terms": "الشروط والأحكام",
  "/cookies": "سياسة ملفات تعريف الارتباط",
};

/**
 * Legal pages. The policy text itself is English only: an Arabic version has to
 * come from a lawyer, not a translation. Arabic visitors get the page chrome in
 * Arabic and a note saying so, with the text set left to right.
 */
export function LegalPage({
  href,
  title,
  updated,
  intro,
  sections,
}: {
  href: string;
  title: string;
  updated: string;
  intro: ReactNode;
  sections: { id: string; title: string; body: ReactNode }[];
}) {
  const t = useTr();
  const ar = useLang() === "ar";
  const en = ar ? ({ lang: "en", dir: "ltr" } as const) : {};
  return (
    <>
      <PageIntro crumbs={[{ href, label: ar ? (TITLES_AR[href] ?? title) : title }]} title={ar ? (TITLES_AR[href] ?? title) : title} lead={<span {...en}>{intro}</span>}>
        <p className="mt-4 font-data text-sm font-semibold text-ink-600">
          {t("Last updated", "آخر تحديث")} <span dir="ltr">{updated}</span>
        </p>
        {ar ? (
          <p className="mt-5 flex max-w-2xl gap-2.5 rounded-md bg-sky-50 px-4 py-3 text-sm text-sky-900">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            هذه الصفحة متاحة حاليًا باللغة الإنجليزية فقط. ستتوفر النسخة العربية بعد مراجعتها من محامٍ في الإمارات.
          </p>
        ) : null}
        <p className="mt-5 flex max-w-2xl gap-2.5 rounded-md bg-warning-bg px-4 py-3 text-sm text-warning">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t(
            "Draft for review. Items in [brackets] are placeholders, and this text should be checked by a UAE-qualified lawyer before launch.",
            "مسودة للمراجعة. ما بين [قوسين] نصوص مؤقتة، ويجب أن يراجع هذا النص محامٍ مؤهل في الإمارات قبل الإطلاق.",
          )}
        </p>
      </PageIntro>
      <div className="container-vz grid gap-12 pb-24 lg:grid-cols-[16rem_1fr]">
        <nav aria-label={t("On this page", "في هذه الصفحة")} className="hidden lg:block">
          <ol className="sticky top-28 space-y-2.5 text-[0.95rem]">
            <li className="pb-1 text-sm font-bold text-ink-600">{t("On this page", "في هذه الصفحة")}</li>
            {sections.map((s) => (
              <li key={s.id} {...en}>
                <a href={`#${s.id}`} className="text-ink-700 hover:text-sky-700">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div {...en} className="prose-vz">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2>{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
