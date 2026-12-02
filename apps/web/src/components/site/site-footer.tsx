"use client";

import Link from "@/components/site/link";
import { FacebookLogo, InstagramLogo, LinkedinLogo, Mail, MapPin, Phone, TiktokLogo, XLogo, type Icon } from "@vizamore/ui/icons";
import { BlobField } from "@vizamore/ui";
import { site, siteAr } from "@/config/site";
import { useLang, useTr } from "@/i18n/client";
import { Logo } from "./logo";

const SOCIAL_ICON: Record<string, Icon> = { Instagram: InstagramLogo, Facebook: FacebookLogo, LinkedIn: LinkedinLogo, TikTok: TiktokLogo, X: XLogo };

/** The one Deep Sea band on every page (dark in both themes). Legal links live here and only here. */
export function SiteFooter() {
  const t = useTr();
  const lang = useLang();
  const year = new Date().getFullYear();
  const services = [
    { href: "/visas", label: t("Visas", "التأشيرات") },
    { href: "/tours", label: t("Tours and holidays", "الرحلات والعطلات") },
    { href: "/flights", label: t("Flights", "الطيران") },
    { href: "/hotels", label: t("Hotels", "الفنادق") },
    { href: "/insurance", label: t("Travel insurance", "تأمين السفر") },
  ];
  const company = [
    { href: "/about", label: t("About us", "من نحن") },
    { href: "/careers", label: t("Careers", "الوظائف") },
    { href: "/contact", label: t("Contact", "تواصل معنا") },
    { href: "/track", label: t("Track an enquiry", "تابع طلبًا") },
  ];
  // On phones the footer runs down behind the tab bar (its bottom padding is the
  // bar's reserved space), so the page ends in Deep Sea with no light strip.
  return (
    <footer className="tone-keep relative isolate overflow-hidden bg-deep pb-[calc(var(--tabbar-h)+88px)] text-snow lg:pb-10">
      <BlobField variant="deep" />
      <div className="container-vz relative pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
          <div>
            <Logo tone="light" height={46} />
            <p className="mt-5 max-w-sm text-ink-300">
              {t(
                "A Dubai travel consultancy for visas, tours, flights, hotels and travel insurance. One enquiry, one consultant, start to finish.",
                "مكتب استشارات سفر في دبي للتأشيرات والرحلات والطيران والفنادق وتأمين السفر. طلب واحد ومستشار واحد من البداية إلى النهاية.",
              )}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2.5" aria-label={t("Social media", "وسائل التواصل الاجتماعي")}>
              {site.socials.map((s) => {
                const SocialIcon = SOCIAL_ICON[s.label];
                return (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      rel="noopener noreferrer"
                      target="_blank"
                      aria-label={t(`Vizamore on ${s.label}`, `فيزامور على ${s.label}`)}
                      className="grid size-11 place-items-center rounded-full bg-snow/10 text-snow transition-colors hover:bg-sky-400 hover:text-deep focus-visible:shadow-[var(--focus-ring)]"
                    >
                      {SocialIcon ? <SocialIcon aria-hidden className="size-[22px]" /> : s.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav aria-label={t("Services", "الخدمات")}>
            <h2 className="text-base font-bold text-snow">{t("Services", "الخدمات")}</h2>
            <ul className="mt-4 space-y-2.5">
              {services.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-300 transition-colors hover:text-sky-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("Company", "الشركة")}>
            <h2 className="text-base font-bold text-snow">{t("Company", "الشركة")}</h2>
            <ul className="mt-4 space-y-2.5">
              {company.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-300 transition-colors hover:text-sky-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-base font-bold text-snow">{t("Visit or call", "زرنا أو اتصل بنا")}</h2>
            <address className="mt-4 space-y-3 not-italic text-ink-300">
              <p className="flex gap-3">
                <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-sky-300" />
                <span>
                  {site.address.map((l, i) => (
                    <span key={l} className="block">
                      {lang === "ar" && i === site.address.length - 1 ? siteAr.city : l}
                    </span>
                  ))}
                </span>
              </p>
              {site.phones.map((p) => (
                <p key={p.href} className="flex gap-3">
                  <Phone aria-hidden className="mt-1 size-4 shrink-0 text-sky-300" />
                  <a href={p.href} className="hover:text-sky-300">
                    {lang === "ar" ? (siteAr.phoneLabels[p.label] ?? p.label) : p.label}:{" "}
                    <span dir="ltr" className="font-data">
                      {p.display}
                    </span>
                  </a>
                </p>
              ))}
              <p className="flex gap-3">
                <Mail aria-hidden className="mt-1 size-4 shrink-0 text-sky-300" />
                <a href={`mailto:${site.email}`} className="hover:text-sky-300">
                  {site.email}
                </a>
              </p>
              <p className="ps-7 text-sm">{lang === "ar" ? siteAr.hours : site.hours}</p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-snow/15 pt-6 text-sm text-ink-300 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.legalName}. {site.tradeLicence}.
          </p>
          <nav aria-label={t("Legal", "قانوني")}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <Link href="/privacy" className="hover:text-sky-300">
                  {t("Privacy policy", "سياسة الخصوصية")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-sky-300">
                  {t("Terms and conditions", "الشروط والأحكام")}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-sky-300">
                  {t("Cookie policy", "سياسة ملفات تعريف الارتباط")}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <p className="mt-4 text-xs text-ink-400">
          {t("Designed by", "صمّمه")}{" "}
          <a
            href="https://www.shinelabsinnovations.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-ink-300 transition-colors hover:text-sky-300 focus-visible:text-sky-300"
          >
            Shine Labs Innovations
          </a>
        </p>
      </div>
    </footer>
  );
}
