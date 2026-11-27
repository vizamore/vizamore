import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { POPULAR_VISAS, VISA_DESTINATIONS } from "@vizamore/core";
import { Flag, Reveal, RevealText } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { VisaDirectory } from "@/components/visas/visa-directory";
import { blurProps } from "@/lib/blur";

export const metadata: Metadata = {
  title: "Visas",
  description: "Schengen, US, UK, Canada, Japan, South Korea, Australia and more. Tell us where you're going and we prepare the application with you.",
};

export default function VisasPage() {
  const others = VISA_DESTINATIONS.filter((v) => !v.popular);
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/visas", label: "Visas" }]}
        title="Visas, prepared with you"
        lead="Tell us where you're going and why. A consultant checks what your passport needs, builds the document list, fills the forms and books the appointment."
        aside={<EnquiryForm variant="stack" source="visas-page" lockService="visa" listenToRequests heading={<h2 className="mb-2 text-2xl font-extrabold">Get visa info</h2>} />}
      />

      <section aria-labelledby="popular-title" className="section pt-4">
        <div className="container-vz">
          <RevealText as="h2" className="h2">
            <span id="popular-title">Most <span className="charm text-coral-700">asked</span> for</span>
          </RevealText>
          <Reveal effect="rise" stagger={0.06} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR_VISAS.map((v) => (
              <Link
                key={v.slug}
                href={`/visas/${v.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl bg-snow shadow-md outline-hidden transition-shadow hover:shadow-lg focus-visible:shadow-[var(--focus-ring)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={v.image} alt={v.landmark} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" {...blurProps(v.image)} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="flex items-center gap-2.5 text-[1.4rem] font-extrabold leading-tight">
                    <Flag code={v.countryCode ?? "schengen"} className="h-4 w-6 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(10,30,43,0.12)]" />
                    {v.name}
                  </h3>
                  <p className="mt-1.5 font-data text-[0.9375rem] font-semibold text-ink-700">{v.visaName}</p>
                  <span className="mt-auto pt-4">
                    <span className="inline-flex h-11 items-center rounded-pill bg-deep px-5 font-bold text-snow transition-colors group-hover:bg-ink-800">Read the guide</span>
                  </span>
                </div>
              </Link>
            ))}
          </Reveal>

          <h3 className="mt-16 text-2xl font-extrabold">More visa guides</h3>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {others.map((v) => (
              <li key={v.slug}>
                <Link href={`/visas/${v.slug}`} className="glass inline-flex h-12 items-center gap-2.5 rounded-pill px-4 font-bold text-deep transition-colors hover:bg-white">
                  <Flag code={v.countryCode ?? "schengen"} /> {v.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="all-title" className="section band-tint">
        <div className="container-vz">
          <RevealText as="h2" className="h2 max-w-[18ch]">
            <span id="all-title">Going somewhere else?</span>
          </RevealText>
          <p className="lead mt-4">We handle visas for most countries. Find yours and send us the details.</p>
          <div className="mt-10">
            <VisaDirectory />
          </div>
        </div>
      </section>
    </>
  );
}
