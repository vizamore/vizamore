"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { BedDouble, Plane, ShieldCheck } from "@vizamore/ui/icons";
import { BlobField, RevealText, Segmented } from "@vizamore/ui";
import type { Service } from "@vizamore/core";
import { useEnquiry } from "@/components/enquiry/enquiry-context";
import { blurProps } from "@/lib/blur";

const PANELS: Record<"flight" | "hotel" | "insurance", { title: string; cta: string; body: string; points: string[]; image: string; alt: string; icon: typeof Plane }> = {
  flight: {
    title: "Flights",
    cta: "Get flight info",
    body: "One way, return or multi-city. Tell us the route and the dates and we compare fares and baggage for you.",
    points: ["Economy to first class", "Group and family bookings", "Changes handled by your consultant"],
    image: "/images/places/cta-help.jpg",
    alt: "Travellers in an airport arrivals hall",
    icon: Plane,
  },
  hotel: {
    title: "Hotels",
    cta: "Get hotel info",
    body: "Name the city, the dates and how long you're staying. We shortlist hotels that fit the trip and the budget.",
    points: ["City, resort and family stays", "Rooms booked in your name", "Hotel bookings that visa applications accept"],
    image: "/images/destinations/switzerland-1.jpg",
    alt: "Hotel by a Swiss lake",
    icon: BedDouble,
  },
  insurance: {
    title: "Travel insurance",
    cta: "Get insurance info",
    body: "Cover for the countries and dates you pick, including policies that meet Schengen visa rules.",
    points: ["Cover for every country on your route", "Medical, cancellation and baggage cover", "Policy documents for your visa file"],
    image: "/images/visas/visa-boarding.jpg",
    alt: "Passport and boarding pass",
    icon: ShieldCheck,
  },
};

export function OthersBand() {
  const { startEnquiry } = useEnquiry();
  const [tab, setTab] = useState<"flight" | "hotel" | "insurance">("flight");
  const p = PANELS[tab];
  return (
    <section aria-labelledby="others-title" className="section relative isolate">
      {/* Background and blobs in one layer that fades out top and bottom, so the band melts into the page with no edge. */}
      <div
        aria-hidden
        className="absolute inset-x-0 -inset-y-16 -z-10 overflow-hidden bg-[linear-gradient(180deg,var(--color-sky-100),var(--color-sky-200))] [mask-image:linear-gradient(180deg,transparent_0%,#000_28%,#000_72%,transparent_100%)]"
      >
        <BlobField />
      </div>
      <div className="container-vz relative grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <RevealText as="h2" className="h2">
            <span id="others-title">The rest of the <span className="charm text-sky-700">trip</span>, too</span>
          </RevealText>
          <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-ink-700">
            Already have the visa or the holiday? We book the pieces around it.
          </p>
          <Segmented
            label="Service"
            className="mt-8 bg-white/70"
            options={[
              { value: "flight", label: "Flights" },
              { value: "hotel", label: "Hotels" },
              { value: "insurance", label: "Insurance" },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>

        <div className="relative overflow-hidden rounded-xl bg-snow p-3 shadow-lg sm:p-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-5 sm:grid-cols-[1fr_1.05fr]"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-lg sm:aspect-auto sm:min-h-[300px]">
                <Image src={p.image} alt={p.alt} fill sizes="(min-width: 1024px) 28vw, 90vw" className="object-cover" {...blurProps(p.image)} />
              </div>
              <div className="flex flex-col p-2 sm:py-4 sm:pr-4">
                <p.icon aria-hidden className="size-8 text-coral-600" />
                <h3 className="mt-3 text-[1.75rem] font-extrabold">{p.title}</h3>
                <p className="mt-2 text-ink-700">{p.body}</p>
                <ul className="mt-4 space-y-2">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5 text-ink-800">
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-coral-500" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => startEnquiry(tab as Service)}
                  className="mt-6 inline-flex h-12 items-center self-start rounded-pill bg-coral-500 px-6 font-bold text-deep shadow-[0_8px_20px_-10px_rgba(253,97,75,0.8)] transition-colors hover:bg-coral-400 focus-visible:shadow-[var(--focus-ring)]"
                >
                  {p.cta}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
