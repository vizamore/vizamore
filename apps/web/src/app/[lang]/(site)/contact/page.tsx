import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "@vizamore/ui/icons";
import { PageIntro } from "@/components/site/page-intro";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { site, siteAr } from "@/config/site";
import { langOf, tr } from "@/i18n/lang";

type Props = PageProps<"/[lang]/contact">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "Contact", "تواصل معنا"),
    description: tr(
      lang,
      "Call, message or visit Vizamore in Dubai, or send an enquiry and a consultant calls you back.",
      "اتصل بفيزامور أو راسلها أو زرها في دبي، أو أرسل طلبًا ويتصل بك مستشار.",
    ),
  };
}

export default async function ContactPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  const rows = [
    ...site.phones.map((p) => ({
      icon: Phone,
      label: lang === "ar" ? `مكتب ${siteAr.phoneLabels[p.label] ?? p.label}` : `${p.label} desk`,
      value: p.display,
      href: p.href,
      data: true,
    })),
    { icon: MessageCircle, label: t("WhatsApp", "واتساب"), value: site.whatsapp.display, href: site.whatsapp.href, data: true },
    { icon: Mail, label: t("Email", "البريد الإلكتروني"), value: site.email, href: `mailto:${site.email}`, data: false },
  ];
  return (
    <PageIntro
      crumbs={[{ href: "/contact", label: t("Contact", "تواصل معنا") }]}
      title={t("Talk to a consultant", "تحدث إلى مستشار")}
      lead={t(
        "Call or message us, visit the office, or send an enquiry and we'll call you.",
        "اتصل بنا أو راسلنا، أو زر المكتب، أو أرسل طلبًا ونتصل بك.",
      )}
      aside={
        <EnquiryForm
          variant="stack"
          source="contact-page"
          listenToRequests
          heading={<h2 className="mb-4 text-2xl font-extrabold">{t("Send an enquiry", "أرسل طلبًا")}</h2>}
        />
      }
    >
      <ul className="mt-10 grid gap-3">
        {rows.map((r) => (
          <li key={r.label}>
            <a
              href={r.href}
              className="glass group flex items-center gap-4 rounded-lg px-5 py-4 transition-colors hover:bg-white"
              {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <r.icon aria-hidden className="size-6 shrink-0 text-sky-600" />
              <span>
                <span className="block text-sm font-semibold text-ink-600">{r.label}</span>
                <span dir="ltr" className={r.data ? "block font-data text-xl font-semibold" : "block text-xl font-bold"}>
                  {r.value}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <address className="flex gap-3 not-italic">
          <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-sky-600" />
          <span>
            <span className="block font-bold">{t("Office", "المكتب")}</span>
            {site.address.map((l, i) => (
              <span key={l} className="block text-ink-700">
                {lang === "ar" && i === site.address.length - 1 ? siteAr.city : l}
              </span>
            ))}
          </span>
        </address>
        <p className="flex gap-3">
          <Clock aria-hidden className="mt-1 size-5 shrink-0 text-sky-600" />
          <span>
            <span className="block font-bold">{t("Opening hours", "ساعات العمل")}</span>
            <span className="block text-ink-700">{lang === "ar" ? siteAr.hours : site.hours}</span>
          </span>
        </p>
      </div>
    </PageIntro>
  );
}
