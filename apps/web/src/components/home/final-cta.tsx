"use client";

import { Phone, WhatsappLogo } from "@vizamore/ui/icons";
import { BlobField, RevealText, scrollToTarget } from "@vizamore/ui";
import { site } from "@/config/site";

export function FinalCta() {
  const toForm = () => {
    const target = Array.from(document.querySelectorAll<HTMLElement>("[data-enquire-anchor]")).find((el) => el.offsetParent !== null);
    if (target) scrollToTarget(target, -140);
  };
  return (
    <section aria-labelledby="cta-title" className="section pt-0">
      <div className="container-vz">
        <div className="relative isolate overflow-hidden rounded-xl bg-[linear-gradient(160deg,var(--color-sky-100),var(--color-sky-200)_55%,var(--color-sky-300))] px-6 py-[clamp(2rem,7svh,5rem)] text-center text-deep shadow-md sm:px-12">
          <BlobField />
          <RevealText as="h2" className="relative mx-auto max-w-[20ch] text-[clamp(2rem,1.2rem+3vw,3.8rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            <span id="cta-title">Tell us where you&apos;re <span className="charm text-coral-700">headed</span></span>
          </RevealText>
          <p className="relative mx-auto mt-4 max-w-[48ch] text-lg text-ink-800">
            Ask for info in a minute, or talk to a consultant now.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={toForm}
              className="inline-flex h-14 items-center gap-2 rounded-pill bg-coral-500 px-7 text-[1.0625rem] font-bold text-deep shadow-[0_12px_28px_-10px_rgba(10,30,43,0.5)] transition-colors hover:bg-coral-400 focus-visible:shadow-[var(--focus-ring)]"
            >
              Get info
            </button>
            <a href={site.phones[0]!.href} className="inline-flex h-14 items-center gap-2 rounded-pill bg-snow px-6 font-bold text-deep shadow-sm transition-colors hover:bg-sky-50">
              <Phone aria-hidden className="size-5 text-sky-700" /> Call <span className="font-data">{site.phones[0]!.display}</span>
            </a>
            <a href={site.whatsapp.href} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center gap-2 rounded-pill bg-snow px-6 font-bold text-deep shadow-sm transition-colors hover:bg-sky-50">
              <WhatsappLogo aria-hidden className="size-5 text-success" /> WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
