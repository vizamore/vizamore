"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock, Globe, Stamp } from "@vizamore/ui/icons";
import { POPULAR_VISAS, VISA_DESTINATIONS } from "@vizamore/core";
import { Flag, Reveal, RevealText } from "@vizamore/ui";
import { useEnquiry } from "@/components/enquiry/enquiry-context";
import { blurProps } from "@/lib/blur";

/**
 * The seven most asked-for visas as a grid (no sideways scrolling): photo on
 * top, the facts and a real button below it. The eighth cell opens the full
 * list, so the grid always closes as a rectangle.
 */
export function PopularVisas() {
  const { startEnquiry } = useEnquiry();
  return (
    <section aria-labelledby="visas-title" className="section relative">
      <div className="container-vz">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
          <div>
            <RevealText as="h2" className="h2 max-w-[16ch] lg:max-w-none">
              <span id="visas-title">
                Where do you need a <span className="charm text-coral-700">visa</span>?
              </span>
            </RevealText>
            <p className="lead mt-3 lg:max-w-[78ch]">
              Pick the country. We check what your passport needs, prepare the file with you and book the appointment.
            </p>
          </div>
          <Link href="/visas" className="link inline-flex shrink-0 items-center gap-2 text-lg font-bold">
            All visa destinations
          </Link>
        </div>

        <Reveal effect="rise" stagger={0.06} className="mt-[clamp(1rem,3svh,2.5rem)] grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-6">
          {POPULAR_VISAS.map((v) => (
            <article key={v.slug} className="group relative flex flex-col overflow-hidden rounded-xl bg-snow shadow-md transition-shadow duration-300 hover:shadow-lg">
              <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/11] lg:aspect-[16/10]">
                <Image
                  src={v.image}
                  alt={v.landmark}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  {...blurProps(v.image)}
                />
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-4 lg:p-5">
                <h3 className="flex items-center gap-2 text-[1.0625rem] font-extrabold leading-tight sm:gap-2.5 sm:text-[1.3rem] lg:text-[1.5rem]">
                  <Flag code={v.countryCode ?? "schengen"} className="h-3.5 w-5 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(10,30,43,0.12)] sm:h-4 sm:w-6" />
                  <Link href={`/visas/${v.slug}`} className="outline-hidden hover:text-sky-700 focus-visible:underline">
                    {v.name}
                  </Link>
                </h3>
                <p className="mt-1.5 flex items-start gap-2 font-data text-[0.8125rem] font-semibold text-ink-700 sm:text-[0.9375rem]">
                  <Stamp aria-hidden className="mt-[3px] size-4 shrink-0 text-coral-600" />
                  {v.visaName}
                </p>
                <p className="mt-1 hidden items-start gap-2 text-[0.9375rem] text-ink-600 sm:flex">
                  <Clock aria-hidden className="mt-[4px] size-4 shrink-0 text-sky-600" />
                  Usually {v.processing.toLowerCase()}
                </p>
                <div className="mt-auto pt-3 sm:pt-[clamp(0.75rem,1.8svh,1.25rem)]">
                  <button
                    type="button"
                    onClick={() => startEnquiry("visa", { destination: v.countryCode ?? "schengen" })}
                    aria-label={`Get ${v.name} visa info`}
                    className="inline-flex h-11 w-full items-center justify-center rounded-pill bg-coral-500 px-3 text-[0.9375rem] font-bold text-deep sm:px-5 sm:text-base lg:h-12 shadow-[0_8px_20px_-10px_rgba(253,97,75,0.8)] transition-colors hover:bg-coral-400 focus-visible:shadow-[var(--focus-ring)]"
                  >
                    Get visa info
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* Closes the grid. Not one big link: the other guides are links of their own inside it. */}
          <div className="flex flex-col justify-between rounded-xl bg-[linear-gradient(155deg,var(--color-sky-600),var(--color-sky-800))] p-4 text-snow shadow-md sm:p-6 lg:col-span-2 lg:p-8">
            <div>
              <Globe aria-hidden className="size-8 text-coral-300 sm:size-10" />
              <p className="mt-4 text-[1.15rem] font-extrabold leading-tight sm:text-[1.5rem] lg:text-[2rem]">
                {VISA_DESTINATIONS.length} visa destinations
              </p>
              <p className="mt-1.5 hidden text-sky-50 sm:block">Document checklists, timings and the process for each one.</p>
              <ul aria-label="More visa guides" className="mt-5 hidden flex-wrap gap-2 lg:flex">
                {VISA_DESTINATIONS.filter((d) => !d.popular).map((d) => (
                  <li key={d.slug}>
                    <Link
                      href={`/visas/${d.slug}`}
                      className="inline-flex h-9 items-center gap-2 rounded-pill bg-white/12 px-3 text-sm font-semibold text-snow outline-hidden transition-colors hover:bg-white/22 focus-visible:shadow-[var(--focus-ring)]"
                    >
                      {d.countryCode ? <Flag code={d.countryCode} className="h-3 w-[18px] rounded-[2px]" /> : null}
                      {d.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/visas"
              className="mt-3 inline-flex h-11 items-center gap-2 self-start rounded-pill bg-snow px-4 text-[0.9375rem] font-bold text-deep outline-hidden transition-colors hover:bg-sky-50 focus-visible:shadow-[var(--focus-ring)] sm:mt-6 sm:px-5 sm:text-base"
            >
              See all
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
