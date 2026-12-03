import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/site/link";
import { MapPin } from "@vizamore/ui/icons";
import { Reveal, RevealText, buttonClass } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { Chibi } from "@/components/chibi";
import { site, siteAr } from "@/config/site";
import { langOf, tr } from "@/i18n/lang";
import { blurProps } from "@/lib/blur";

type Props = PageProps<"/[lang]/about">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "About us", "من نحن"),
    description: tr(
      lang,
      `Vizamore is a Dubai travel consultancy run by a team with more than ${site.yearsExperience} years in the travel industry.`,
      `فيزامور مكتب استشارات سفر في دبي يديره فريق لديه أكثر من ${site.yearsExperience} سنوات في قطاع السفر.`,
    ),
  };
}

export default async function AboutPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  const years = site.yearsExperience;
  const principles = [
    {
      title: t("One consultant, start to finish", "مستشار واحد من البداية إلى النهاية"),
      body: t(
        "The person who takes your first call is the person who sends your tickets. You never explain your trip twice.",
        "من يرد على مكالمتك الأولى هو من يرسل لك تذاكرك. لن تشرح رحلتك مرتين.",
      ),
    },
    {
      title: t("We say what we know and what we don't", "نقول ما نعرفه وما لا نعرفه"),
      body: t(
        "Embassies set the rules and the timelines. We tell you what's usual, what's uncertain, and what we'll do if it changes.",
        "السفارات تضع الشروط والمدد. نخبرك بما هو معتاد، وما هو غير مؤكد، وما سنفعله إن تغيّر شيء.",
      ),
    },
    {
      title: t("Paperwork checked before it leaves us", "نراجع الأوراق قبل أن تخرج من عندنا"),
      body: t(
        "Every form and document is read line by line against the embassy's list before we submit anything.",
        "نقرأ كل نموذج ومستند سطرًا سطرًا ونطابقه مع قائمة السفارة قبل أن نقدّم أي شيء.",
      ),
    },
    {
      title: t("Updates without chasing", "تحديثات دون أن تلاحقنا"),
      body: t(
        "Your account and your inbox show where things stand, so you don't have to call to ask.",
        "حسابك وبريدك يوضحان أين وصلت الأمور، فلا تحتاج إلى الاتصال للسؤال.",
      ),
    },
  ];
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/about", label: t("About us", "من نحن") }]}
        title={
          <>
            {t("Travel people, based in", "أهل سفر، مقرّهم")} <span className="charm text-sky-700">{t("Dubai", "دبي")}</span>
          </>
        }
        lead={t(
          `Vizamore is a Dubai travel consultancy run by a team with more than ${years} years in the travel industry. Visas, holidays, flights, hotels and insurance sit behind one phone number and one consultant.`,
          `فيزامور مكتب استشارات سفر في دبي يديره فريق لديه أكثر من ${years} سنوات في قطاع السفر. التأشيرات والعطلات والطيران والفنادق والتأمين، كلها خلف رقم هاتف واحد ومستشار واحد.`,
        )}
      />

      <section className="container-vz">
        <div className="relative grid overflow-hidden rounded-xl shadow-lg lg:grid-cols-[1.2fr_1fr]">
          <div className="relative aspect-[16/11] lg:aspect-auto lg:min-h-[520px]">
            <Image
              src="/images/places/intro-planning.jpg"
              alt={t("Mediterranean cove framed by a limestone arch and olive branches", "خليج على البحر المتوسط يظهر من خلال قوس حجري وأغصان زيتون")}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
              {...blurProps("/images/places/intro-planning.jpg")}
            />
          </div>
          <div className="relative isolate flex flex-col justify-center px-6 py-12 sm:px-10">
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,var(--color-sky-100),var(--color-sky-200))]" aria-hidden />
            <p dir="ltr" className="self-start font-data text-7xl font-semibold leading-none text-sky-700 rtl:self-end">
              {years}+
            </p>
            <p className="mt-3 max-w-[24ch] text-2xl font-extrabold leading-snug">{t("years of experience across our team", "سنوات من الخبرة لدى فريقنا")}</p>
            <p className="mt-4 max-w-[42ch] text-ink-800">
              {t(
                "Years of embassy rules, airline fares and hotel bookings add up to knowing which details trip people up, and catching them early.",
                "سنوات مع شروط السفارات وأسعار الطيران وحجوزات الفنادق تعني أننا نعرف التفاصيل التي تُربك المسافرين، ونتداركها مبكرًا.",
              )}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles-title" className="section">
        <div className="container-vz grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <RevealText as="h2" className="h2">
              <span id="principles-title">
                {t("How we", "كيف")} <span className="charm text-sky-700">{t("work", "نعمل")}</span>
              </span>
            </RevealText>
            <Chibi n="032" width={150} className="mt-10 hidden lg:block" />
          </div>
          <Reveal as="ol" effect="rise" stagger={0.07} className="divide-y divide-ink-200">
            {principles.map((p) => (
              <li key={p.title} className="py-7 first:pt-0">
                <div>
                  <h3 className="text-2xl font-extrabold">{p.title}</h3>
                  <p className="mt-2 max-w-[56ch] text-lg text-ink-600">{p.body}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="visit-title" className="section band-tint">
        <div className="container-vz grid items-center gap-10 lg:grid-cols-2">
          <div>
            <RevealText as="h2" className="h2">
              <span id="visit-title">{t("Come and see us", "تفضّل بزيارتنا")}</span>
            </RevealText>
            <p className="lead mt-4">
              {t(
                "Bring your passport and your questions. Calling ahead means a consultant is free when you arrive.",
                "أحضر جواز سفرك وأسئلتك. اتصل قبل حضورك ليكون مستشار متفرغًا لك عند وصولك.",
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className={buttonClass("primary", "lg")}>
                {t("Contact details", "بيانات التواصل")}
              </Link>
              <Link href="/careers" className={buttonClass("secondary", "lg")}>
                {t("Work with us", "اعمل معنا")}
              </Link>
            </div>
          </div>
          <address className="glass rounded-xl p-6 not-italic sm:p-8">
            <p className="flex items-start gap-3 text-lg">
              <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-sky-600" />
              <span>
                {site.address.map((l, i) => (
                  <span key={l} className="block">
                    {lang === "ar" && i === site.address.length - 1 ? siteAr.city : l}
                  </span>
                ))}
              </span>
            </p>
            <p className="mt-4 ps-8 text-ink-600">{lang === "ar" ? siteAr.hours : site.hours}</p>
          </address>
        </div>
      </section>
    </>
  );
}
