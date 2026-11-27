import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, MapPin } from "@vizamore/ui/icons";
import { Reveal, RevealText } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { Chibi } from "@/components/chibi";
import { getOpenPostings } from "@/lib/data";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at Vizamore, a travel consultancy in Dubai.",
};

export default async function CareersPage() {
  const postings = await getOpenPostings();
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/careers", label: "Careers" }]}
        title="Work at Vizamore"
        lead="We're a Dubai team that likes getting the details right for travellers. If that sounds like you, have a look at what's open."
      />
      <section aria-labelledby="open-title" className="container-vz pb-24">
        <RevealText as="h2" className="h2">
          <span id="open-title">Open roles</span>
        </RevealText>
        {postings.length ? (
          <Reveal as="ul" effect="rise" stagger={0.06} className="mt-8 grid gap-4">
            {postings.map((p) => (
              <li key={p.id}>
                <Link href={`/careers/${p.slug}`} className="glass group flex flex-col gap-4 rounded-xl p-6 transition-colors hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div>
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
                  <span className="inline-flex shrink-0 items-center gap-2 font-bold text-sky-700">
                    View role
                  </span>
                </Link>
              </li>
            ))}
          </Reveal>
        ) : (
          <div className="glass mt-8 flex flex-col items-center rounded-xl px-6 py-14 text-center">
            <Chibi n="085" width={120} />
            <h3 className="mt-4 text-2xl font-extrabold">No open roles right now</h3>
            <p className="mt-2 max-w-md text-ink-600">
              We still like hearing from good people. Send your CV to{" "}
              <a className="link" href={`mailto:${site.careersEmail}`}>
                {site.careersEmail}
              </a>
              .
            </p>
          </div>
        )}
        <p className="mt-10 text-ink-600">
          Don&apos;t see the right role? Email your CV to{" "}
          <a className="link font-semibold" href={`mailto:${site.careersEmail}`}>
            {site.careersEmail}
          </a>
          .
        </p>
      </section>
    </>
  );
}
