import type { Metadata } from "next";
import Link from "@/components/site/link";
import { Briefcase, MapPin } from "@vizamore/ui/icons";
import { Reveal, RevealText } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { Chibi } from "@/components/chibi";
import { getOpenPostings } from "@/lib/data";
import { site } from "@/config/site";
import { langOf, tr } from "@/i18n/lang";

type Props = PageProps<"/[lang]/careers">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "Careers", "الوظائف"),
    description: tr(lang, "Open roles at Vizamore, a travel consultancy in Dubai.", "الوظائف المتاحة في فيزامور، مكتب استشارات سفر في دبي."),
  };
}

export default async function CareersPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  // Roles are written in the portal in English.
  const en = lang === "ar" ? ({ lang: "en" } as const) : {};
  const postings = await getOpenPostings();
  const cvLink = (
    <a className="link font-semibold" href={`mailto:${site.careersEmail}`}>
      {site.careersEmail}
    </a>
  );
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/careers", label: t("Careers", "الوظائف") }]}
        title={t("Work at Vizamore", "اعمل في فيزامور")}
        lead={t(
          "We're a Dubai team that likes getting the details right for travellers. If that sounds like you, have a look at what's open.",
          "نحن فريق في دبي يحب أن يتقن التفاصيل من أجل المسافرين. إن كان هذا يشبهك، فاطّلع على الوظائف المتاحة.",
        )}
      />
      <section aria-labelledby="open-title" className="container-vz pb-24">
        <RevealText as="h2" className="h2">
          <span id="open-title">{t("Open roles", "الوظائف المتاحة")}</span>
        </RevealText>
        {postings.length ? (
          <Reveal as="ul" effect="rise" stagger={0.06} className="mt-8 grid gap-4">
            {postings.map((p) => (
              <li key={p.id}>
                <Link href={`/careers/${p.slug}`} className="glass group flex flex-col gap-4 rounded-xl p-6 transition-colors hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div {...en}>
                    <h3 className="text-2xl font-extrabold">{p.title}</h3>
                    <p className="mt-1 max-w-[60ch] text-ink-600">{p.summary}</p>
                    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-data text-sm font-semibold text-ink-700">
                      {p.department ? <li>{p.department.name}</li> : null}
                      <li className="inline-flex items-center gap-1.5">
                        <MapPin aria-hidden className="size-4" /> {p.location}
                      </li>
                      <li className="inline-flex items-center gap-1.5">
                        <Briefcase aria-hidden className="size-4" /> {p.employmentType}, {p.workMode}
                      </li>
                    </ul>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 font-bold text-sky-700">{t("View role", "اعرض الوظيفة")}</span>
                </Link>
              </li>
            ))}
          </Reveal>
        ) : (
          <div className="glass mt-8 flex flex-col items-center rounded-xl px-6 py-14 text-center">
            <Chibi n="085" width={120} />
            <h3 className="mt-4 text-2xl font-extrabold">{t("No open roles right now", "لا وظائف متاحة حاليًا")}</h3>
            <p className="mt-2 max-w-md text-ink-600">
              {t("We still like hearing from good people. Send your CV to", "يسعدنا دائمًا أن نسمع من الأكفاء. أرسل سيرتك الذاتية إلى")} {cvLink}.
            </p>
          </div>
        )}
        <p className="mt-10 text-ink-600">
          {t("Don't see the right role? Email your CV to", "لم تجد الوظيفة المناسبة؟ أرسل سيرتك الذاتية إلى")} {cvLink}.
        </p>
      </section>
    </>
  );
}
