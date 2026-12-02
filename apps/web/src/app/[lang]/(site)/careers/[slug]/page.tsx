import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Briefcase, Building2, MapPin } from "@vizamore/ui/icons";
import { PageIntro } from "@/components/site/page-intro";
import { ApplyForm } from "@/components/careers/apply-form";
import { getOpenPostings, getPosting } from "@/lib/data";
import { langOf, tr } from "@/i18n/lang";

type Props = PageProps<"/[lang]/careers/[slug]">;

export const generateStaticParams = process.env.NEXT_PUBLIC_DEMO === "1"
  ? async () => (await getOpenPostings()).map((p) => ({ slug: p.slug }))
  : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  const p = await getPosting((await params).slug);
  return p ? { title: `${p.title} | ${tr(lang, "Careers", "الوظائف")}`, description: p.summary } : {};
}

export default async function PostingPage({ params }: Props) {
  const lang = await langOf(params);
  // The role itself is written in the portal in English.
  const en = lang === "ar" ? ({ lang: "en" } as const) : {};
  const p = await getPosting((await params).slug);
  if (!p) notFound();
  return (
    <PageIntro
      crumbs={[
        { href: "/careers", label: tr(lang, "Careers", "الوظائف") },
        { href: `/careers/${p.slug}`, label: p.title },
      ]}
      title={<span {...en}>{p.title}</span>}
      lead={<span {...en}>{p.summary}</span>}
      aside={<ApplyForm postingId={p.id} title={p.title} />}
    >
      <ul {...en} className="mt-6 flex flex-wrap gap-2">
        {[
          p.department ? { icon: Building2, t: p.department.name } : null,
          { icon: MapPin, t: p.location },
          { icon: Briefcase, t: `${p.employmentType}, ${p.workMode}` },
        ]
          .filter((x): x is { icon: typeof MapPin; t: string } => !!x)
          .map((x) => (
            <li key={x.t} className="glass inline-flex h-10 items-center gap-2 rounded-pill px-4 font-data text-[0.95rem] font-semibold">
              <x.icon aria-hidden className="size-4 text-sky-600" /> {x.t}
            </li>
          ))}
      </ul>
      <div {...en} className="prose-vz mt-10">
        <ReactMarkdown>{p.body}</ReactMarkdown>
      </div>
    </PageIntro>
  );
}
