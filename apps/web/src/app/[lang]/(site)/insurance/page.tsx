import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";
import { langOf, tr } from "@/i18n/lang";

type Props = PageProps<"/[lang]/insurance">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "Travel insurance", "تأمين السفر"),
    description: tr(
      lang,
      "Travel insurance for the countries and dates you pick, including policies that meet Schengen visa rules.",
      "تأمين سفر للدول والتواريخ التي تختارها، ومنه وثائق تستوفي شروط تأشيرة شنغن.",
    ),
  };
}

export default async function InsurancePage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  return (
    <ServicePage
      service="insurance"
      crumb={{ href: "/insurance", label: t("Travel insurance", "تأمين السفر") }}
      title={
        <>
          <span className="charm normal-case text-sky-700">{t("Travel insurance", "تأمين السفر")}</span>
          {t(", sorted before you fly", " جاهز قبل أن تسافر")}
        </>
      }
      lead={t(
        "Pick the countries and the dates. We arrange cover that fits the trip and, where a visa asks for it, the embassy's rules.",
        "اختر الدول والتواريخ. نرتّب تغطية تناسب الرحلة، وتستوفي شروط السفارة عندما تطلبها التأشيرة.",
      )}
      formTitle={t("Ask about insurance", "اسأل عن التأمين")}
      image="/images/visas/visa-boarding.jpg"
      imageAlt={t("Navy travel bag on a wooden bench by a terminal window", "حقيبة سفر كحلية على مقعد خشبي بجوار نافذة في المطار")}
      pointsTitle={t("What happens after you ask", "ماذا يحدث بعد طلبك")}
      points={[
        { title: t("We check what your trip needs", "نتحقق مما تحتاجه رحلتك"), body: t("Destinations, dates, ages and any visa that sets a minimum cover.", "الوجهات، والتواريخ، والأعمار، وأي تأشيرة تشترط حدًا أدنى للتغطية.") },
        { title: t("Clear options", "خيارات واضحة"), body: t("What each policy covers and what it doesn't, before you pay anything.", "ما تغطيه كل وثيقة وما لا تغطيه، قبل أن تدفع أي شيء.") },
        { title: t("Policy documents by email", "وثائق التأمين على بريدك"), body: t("Ready to print or upload with a visa application.", "جاهزة للطباعة أو الرفع مع طلب التأشيرة.") },
        { title: t("Help if you need to claim", "مساعدة عند المطالبة"), body: t("Your consultant tells you who to call and what to keep.", "يخبرك مستشارك بمن تتصل وبما تحتفظ به.") },
      ]}
      siblings={[
        { href: "/visas", label: t("Visas", "التأشيرات"), line: t("Applications prepared with you", "طلبات نجهّزها معك") },
        { href: "/flights", label: t("Flights", "الطيران"), line: t("Fares compared for your route", "أسعار نقارنها لمسارك") },
      ]}
    />
  );
}
