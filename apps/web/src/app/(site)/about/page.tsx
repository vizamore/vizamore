import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "@vizamore/ui/icons";
import { Reveal, RevealText, buttonClass } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { Chibi } from "@/components/chibi";
import { site } from "@/config/site";
import { blurProps } from "@/lib/blur";

export const metadata: Metadata = {
  title: "About us",
  description: `Vizamore is a Dubai travel consultancy run by a team with more than ${site.yearsExperience} years in the travel industry.`,
};

const PRINCIPLES = [
  { title: "One consultant, start to finish", body: "The person who takes your first call is the person who sends your tickets. You never explain your trip twice." },
  { title: "We say what we know and what we don't", body: "Embassies set the rules and the timelines. We tell you what's usual, what's uncertain, and what we'll do if it changes." },
  { title: "Paperwork checked before it leaves us", body: "Every form and document is read line by line against the embassy's list before we submit anything." },
  { title: "Updates without chasing", body: "Your account and your inbox show where things stand, so you don't have to call to ask." },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/about", label: "About us" }]}
        title={
          <>
            Travel people, based in <span className="charm text-coral-700">Dubai</span>
          </>
        }
        lead={`Vizamore is a Dubai travel consultancy run by a team with more than ${site.yearsExperience} years in the travel industry. Visas, holidays, flights, hotels and insurance sit behind one phone number and one consultant.`}
      />

      <section className="container-vz">
        <div className="relative grid overflow-hidden rounded-xl shadow-lg lg:grid-cols-[1.2fr_1fr]">
          <div className="relative aspect-[16/11] lg:aspect-auto lg:min-h-[520px]">
            <Image src="/images/places/intro-planning.jpg" alt="Planning a trip with a map and passport" fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" {...blurProps("/images/places/intro-planning.jpg")} />
          </div>
          <div className="relative isolate flex flex-col justify-center px-6 py-12 sm:px-10">
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,var(--color-sky-100),var(--color-sky-200))]" aria-hidden />
            <p className="font-data text-7xl font-semibold leading-none text-coral-700">{site.yearsExperience}+</p>
            <p className="mt-3 max-w-[24ch] text-2xl font-extrabold leading-snug">years of experience across our team</p>
            <p className="mt-4 max-w-[42ch] text-ink-800">
              Years of embassy rules, airline fares and hotel bookings add up to knowing which details trip people up, and catching them early.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles-title" className="section">
        <div className="container-vz grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <RevealText as="h2" className="h2">
              <span id="principles-title">How we <span className="charm text-sky-700">work</span></span>
            </RevealText>
            <Chibi n="032" width={150} className="mt-10 hidden lg:block" />
          </div>
          <Reveal as="ol" effect="rise" stagger={0.07} className="divide-y divide-ink-200">
            {PRINCIPLES.map((p) => (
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
              <span id="visit-title">Come and see us</span>
            </RevealText>
            <p className="lead mt-4">Bring your passport and your questions. Calling ahead means a consultant is free when you arrive.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className={buttonClass("primary", "lg")}>
                Contact details
              </Link>
              <Link href="/careers" className={buttonClass("secondary", "lg")}>
                Work with us
              </Link>
            </div>
          </div>
          <address className="glass rounded-xl p-6 not-italic sm:p-8">
            <p className="flex items-start gap-3 text-lg">
              <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-sky-600" />
              <span>
                {site.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </span>
            </p>
            <p className="mt-4 pl-8 text-ink-600">{site.hours}</p>
          </address>
        </div>
      </section>
    </>
  );
}
