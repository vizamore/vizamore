import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Info } from "@vizamore/ui/icons";
import { VISA_DESTINATIONS, VISA_DOCUMENTS, findVisa } from "@vizamore/core";
import { Flag, Reveal, RevealText } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { blurProps } from "@/lib/blur";

export function generateStaticParams() {
  return VISA_DESTINATIONS.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/visas/[slug]">): Promise<Metadata> {
  const v = findVisa((await params).slug);
  if (!v) return {};
  return {
    title: `${v.name} visa`,
    description: `${v.visaName} for ${v.name}: what you need, how long it usually takes, and how Vizamore prepares the application with you.`,
    openGraph: { images: [v.image] },
  };
}

const STEPS = [
  { t: "You send the enquiry", d: "Destination, purpose and your phone number." },
  { t: "We call and check your case", d: "Passport, residence, dates and travel history decide the exact list." },
  { t: "We build the file", d: "Forms filled, documents checked line by line, appointment booked." },
  { t: "You attend, we follow up", d: "Biometrics or submission, then we track the decision with you." },
];

export default async function VisaPage({ params }: PageProps<"/visas/[slug]">) {
  const v = findVisa((await params).slug);
  if (!v) notFound();
  const docs = VISA_DOCUMENTS[v.region];
  const related = VISA_DESTINATIONS.filter((x) => x.slug !== v.slug && (x.region === v.region || x.popular)).slice(0, 8);

  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/visas", label: "Visas" },
          { href: `/visas/${v.slug}`, label: v.name },
        ]}
        title={<>{v.name} visa</>}
        lead={`${v.visaName}. We check what your passport needs, prepare the application with you and book the appointment.`}
        aside={
          <EnquiryForm
            variant="stack"
            source={`visa-${v.slug}`}
            lockService="visa"
            listenToRequests
            prefill={{ destination: v.countryCode ?? "schengen" }}
            heading={
              <h2 className="mb-2 flex items-center gap-3 text-2xl font-extrabold">
                <Flag code={v.countryCode ?? "schengen"} className="h-5 w-[30px]" /> Ask about this visa
              </h2>
            }
          />
        }
      >
        <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-xl shadow-lg">
          <Image src={v.image} alt={v.landmark} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" {...blurProps(v.image)} />
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { k: "Usually takes", val: v.processing },
            { k: "Valid for", val: v.validity },
            { k: "Entries", val: v.entry },
          ].map((f) => (
            <div key={f.k} className="glass rounded-lg px-4 py-3.5">
              <dt className="font-data text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-ink-600">{f.k}</dt>
              <dd className="mt-1 text-[1.0625rem] font-bold leading-snug">{f.val}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 flex gap-2 text-sm text-ink-600">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          Embassy timelines change through the year. We confirm yours when we call.
        </p>
      </PageIntro>

      <section aria-labelledby="docs-title" className="section band-tint">
        <div className="container-vz grid gap-12 lg:grid-cols-2">
          <div>
            <RevealText as="h2" className="h2">
              <span id="docs-title">What you&apos;ll usually need</span>
            </RevealText>
            <p className="lead mt-4">
              The usual list for a {v.purposes.length > 1 ? "tourist or business" : "tourist"} application. The exact list depends on your passport and where you live, so treat this as a starting point.
            </p>
          </div>
          <Reveal as="ul" effect="rise" stagger={0.05} className="space-y-3">
            {docs.map((d) => (
              <li key={d} className="glass flex gap-3 rounded-lg px-4 py-3.5 text-[1.0625rem]">
                <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-sky-600" />
                {d}
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="steps-title" className="section">
        <div className="container-vz">
          <RevealText as="h2" className="h2">
            <span id="steps-title">How we handle it</span>
          </RevealText>
          <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="border-t-2 border-dotted border-sky-300 pt-5">
                <span className="font-data text-sm font-semibold text-sky-700">Step {i + 1}</span>
                <h3 className="mt-1 text-xl font-extrabold">{s.t}</h3>
                <p className="mt-2 text-ink-600">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="related-title" className="section pt-0">
        <div className="container-vz">
          <h2 id="related-title" className="text-2xl font-extrabold">
            Other visa guides
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {related.map((x) => (
              <li key={x.slug}>
                <Link href={`/visas/${x.slug}`} className="glass inline-flex h-12 items-center gap-2.5 rounded-pill px-4 font-bold text-deep transition-colors hover:bg-white">
                  <Flag code={x.countryCode ?? "schengen"} /> {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
