import Link from "next/link";
import { FacebookLogo, InstagramLogo, LinkedinLogo, Mail, MapPin, Phone, TiktokLogo, XLogo, type Icon } from "@vizamore/ui/icons";

const SOCIAL_ICON: Record<string, Icon> = { Instagram: InstagramLogo, Facebook: FacebookLogo, LinkedIn: LinkedinLogo, TikTok: TiktokLogo, X: XLogo };
import { BlobField } from "@vizamore/ui";
import { site } from "@/config/site";
import { Logo } from "./logo";

const services = [
  { href: "/visas", label: "Visas" },
  { href: "/tours", label: "Tours and holidays" },
  { href: "/flights", label: "Flights" },
  { href: "/hotels", label: "Hotels" },
  { href: "/insurance", label: "Travel insurance" },
];
const company = [
  { href: "/about", label: "About us" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
  { href: "/track", label: "Track an enquiry" },
];

/** The one Deep Sea band on every page. Legal links live here and only here. */
export function SiteFooter() {
  const year = new Date().getFullYear();
  // On phones the footer runs down behind the tab bar (its bottom padding is the
  // bar's reserved space), so the page ends in Deep Sea with no light strip.
  return (
    <footer className="relative isolate overflow-hidden bg-deep pb-[calc(var(--tabbar-h)+88px)] text-snow lg:pb-10">
      <BlobField variant="deep" />
      <div className="container-vz relative pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
          <div>
            <Logo tone="light" height={36} />
            <p className="mt-5 max-w-sm text-ink-300">
              A Dubai travel consultancy for visas, tours, flights, hotels and travel insurance. One enquiry, one consultant, start to finish.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Social media">
              {site.socials.map((s) => {
                const Logo = SOCIAL_ICON[s.label];
                return (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      rel="noopener noreferrer"
                      target="_blank"
                      aria-label={`Vizamore on ${s.label}`}
                      className="grid size-11 place-items-center rounded-full bg-snow/10 text-snow transition-colors hover:bg-coral-500 hover:text-deep focus-visible:shadow-[var(--focus-ring)]"
                    >
                      {Logo ? <Logo aria-hidden className="size-[22px]" /> : s.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav aria-label="Services">
            <h2 className="text-base font-bold text-snow">Services</h2>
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

          <nav aria-label="Company">
            <h2 className="text-base font-bold text-snow">Company</h2>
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
            <h2 className="text-base font-bold text-snow">Visit or call</h2>
            <address className="mt-4 space-y-3 not-italic text-ink-300">
              <p className="flex gap-3">
                <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-sky-300" />
                <span>
                  {site.address.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </span>
              </p>
              {site.phones.map((p) => (
                <p key={p.href} className="flex gap-3">
                  <Phone aria-hidden className="mt-1 size-4 shrink-0 text-sky-300" />
                  <a href={p.href} className="hover:text-sky-300">
                    {p.label}: <span className="font-data">{p.display}</span>
                  </a>
                </p>
              ))}
              <p className="flex gap-3">
                <Mail aria-hidden className="mt-1 size-4 shrink-0 text-sky-300" />
                <a href={`mailto:${site.email}`} className="hover:text-sky-300">
                  {site.email}
                </a>
              </p>
              <p className="pl-7 text-sm">{site.hours}</p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-snow/15 pt-6 text-sm text-ink-300 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.legalName}. {site.tradeLicence}.
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <Link href="/privacy" className="hover:text-sky-300">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-sky-300">
                  Terms and conditions
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-sky-300">
                  Cookie policy
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <p className="mt-4 text-xs text-ink-400">
          Designed by{" "}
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
