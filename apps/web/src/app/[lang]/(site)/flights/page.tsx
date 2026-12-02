import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";
import { langOf, tr } from "@/i18n/lang";

type Props = PageProps<"/[lang]/flights">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "Flights", "الطيران"),
    description: tr(
      lang,
      "One way, return and group flights from Dubai. Send your route and dates and a Vizamore consultant compares fares for you.",
      "رحلات ذهاب فقط أو ذهاب وعودة أو للمجموعات من دبي. أرسل المسار والتواريخ، ويقارن لك مستشار فيزامور الأسعار.",
    ),
  };
}

export default async function FlightsPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  return (
    <ServicePage
      service="flight"
      crumb={{ href: "/flights", label: t("Flights", "الطيران") }}
      title={
        <>
          <span className="charm text-sky-700">{t("Flights", "رحلات طيران")}</span>
          {t(", compared for you", " نقارنها لك")}
        </>
      }
      lead={t(
        "Send the route and the dates. A consultant checks fares, baggage and connections across airlines, then books the one you choose.",
        "أرسل المسار والتواريخ. يقارن المستشار الأسعار والأمتعة والتوقفات بين شركات الطيران، ثم يحجز ما تختاره.",
      )}
      formTitle={t("Ask about a flight", "اسأل عن رحلة طيران")}
      image="/images/places/cta-help.jpg"
      imageAlt={t("Aircraft wing above the clouds", "جناح طائرة فوق السحب")}
      pointsTitle={t("What happens after you ask", "ماذا يحدث بعد طلبك")}
      points={[
        { title: t("We call to confirm the details", "نتصل لتأكيد التفاصيل"), body: t("Exact dates, flexible days, cabin, baggage and who's travelling.", "التواريخ بالضبط، والأيام المرنة، ودرجة المقعد، والأمتعة، ومن سيسافر.") },
        {
          title: t("You get options, not a list of 200", "خيارات مختصرة، لا قائمة من 200"),
          body: t("A short choice of fares with the trade-offs explained: price, stops, timing, baggage.", "عدد قليل من الأسعار مع شرح الفروق: السعر، والتوقفات، والتوقيت، والأمتعة."),
        },
        { title: t("We book and send the tickets", "نحجز ونرسل التذاكر"), body: t("E-tickets go to your email. Changes later go through the same consultant.", "تصلك التذاكر الإلكترونية على بريدك، وأي تعديل لاحق يتولاه المستشار نفسه.") },
        { title: t("Add the rest if you need it", "أضف الباقي إن احتجت"), body: t("Hotel, visa and travel insurance can sit in the same enquiry.", "يمكن أن يشمل الطلب نفسه الفندق والتأشيرة وتأمين السفر.") },
      ]}
      siblings={[
        { href: "/hotels", label: t("Hotels", "الفنادق"), line: t("Stays booked around your flights", "إقامات تُحجز حول رحلاتك") },
        { href: "/insurance", label: t("Travel insurance", "تأمين السفر"), line: t("Cover for the whole trip", "تغطية للرحلة كاملة") },
      ]}
    />
  );
}
