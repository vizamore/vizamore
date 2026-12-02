"use client";

import type { ReactNode } from "react";
import { useTr } from "@/i18n/client";
import Image from "next/image";
import Link from "@/components/site/link";
import type { Service } from "@vizamore/core";
import { Reveal, RevealText } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { blurProps } from "@/lib/blur";

type Point = { title: string; body: string };

/** Form-first page for flights, hotels and insurance. */
export function ServicePage({
  service,
  crumb,
  title,
  lead,
  formTitle,
  image,
  imageAlt,
  pointsTitle,
  points,
  siblings,
}: {
  service: Service;
  crumb: { href: string; label: string };
  title: ReactNode;
  lead: string;
  formTitle: string;
  image: string;
  imageAlt: string;
  pointsTitle: string;
  points: Point[];
  siblings: { href: string; label: string; line: string }[];
}) {
  const t = useTr();
  return (
    <>
      <PageIntro
        crumbs={[crumb]}
        title={title}
        lead={lead}
        aside={<EnquiryForm variant="stack" source={`${service}-page`} initialService={service} listenToRequests heading={<h2 className="mb-4 text-2xl font-extrabold">{formTitle}</h2>} />}
      >
        <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-xl shadow-lg">
          <Image src={image} alt={imageAlt} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" {...blurProps(image)} />
        </div>
      </PageIntro>

      <section aria-labelledby="points-title" className="section band-tint">
        <div className="container-vz">
          <RevealText as="h2" className="h2 max-w-[18ch]">
            <span id="points-title">{pointsTitle}</span>
          </RevealText>
          <Reveal as="ol" effect="rise" stagger={0.06} className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {points.map((p) => (
              <li key={p.title} className="border-t-2 border-dotted border-sky-300 pt-5">
                <h3 className="text-xl font-extrabold">{p.title}</h3>
                <p className="mt-2 max-w-[52ch] text-ink-600">{p.body}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section aria-label={t("Other services", "خدمات أخرى")} className="section">
        <div className="container-vz grid gap-4 md:grid-cols-2">
          {siblings.map((s) => (
            <Link key={s.href} href={s.href} className="glass group flex items-center justify-between gap-4 rounded-xl px-6 py-6 transition-colors hover:bg-white">
              <span>
                <span className="block text-2xl font-extrabold">{s.label}</span>
                <span className="mt-1 block text-ink-600">{s.line}</span>
              </span>
              <span aria-hidden className="inline-flex h-11 shrink-0 items-center rounded-pill bg-deep px-5 font-bold text-snow transition-colors group-hover:bg-ink-800">
                {t("View", "اعرض")}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
