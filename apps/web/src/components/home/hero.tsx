"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { registerGsap } from "@vizamore/ui";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { site } from "@/config/site";

const HERO = "/images/hero/airport-runner.jpg";

/**
 * First viewport, after the Harmont reference: the photo runs edge to edge
 * and a white rounded frame sits inset over it. The site header lives in the
 * frame's top edge (it detaches into a floating bar on scroll) and the enquiry
 * bar straddles the frame's bottom edge. The headline sits on the photo's
 * bright left half behind a soft sky scrim, so nothing covers the traveller.
 * Phones: framed photo first, the words and the enquiry card below it.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    registerGsap();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-hero-photo]", { scale: 1.08, duration: 1.8 }, 0)
        .from("[data-hero-frame]", { opacity: 0, scale: 1.03, duration: 1.2 }, 0.1)
        .from("[data-hero-line]", { yPercent: 110, duration: 1.1, stagger: 0.09 }, 0.25)
        .from("[data-hero-lead]", { y: 16, opacity: 0, duration: 0.9 }, 0.6)
        .from("[data-hero-chip]", { y: 14, opacity: 0, scale: 0.92, duration: 0.8, stagger: 0.12 }, 0.8)
        .from("[data-hero-badge]", { y: 14, opacity: 0, duration: 0.8 }, 0.95)
        .from("[data-hero-bar]", { y: 40, opacity: 0, duration: 1.0 }, 0.7);
      gsap.to("[data-hero-photo]", {
        yPercent: 5,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  // Rendered once per layout; only the visible one is in the accessibility tree.
  const headline = (id: string) => (
    <h1 id={id} className="hero-display text-deep">
      <span className="block overflow-hidden pb-[0.08em]">
        <span data-hero-line className="block">
          Holidays, Visas
        </span>
      </span>
      <span className="block overflow-hidden pb-[0.12em]">
        <span data-hero-line className="block">
          and <span className="charm text-coral-700">more</span>
        </span>
      </span>
    </h1>
  );
  const lead = (
    <p data-hero-lead className="mt-4 max-w-[36ch] text-[1.0625rem] font-semibold leading-relaxed text-ink-800 sm:text-lg lg:mt-5 lg:text-xl">
      We prepare your visa file with you and submit it on time, then plan the holiday around it. Your consultant in Dubai answers every question and keeps you posted until you fly.
    </p>
  );

  return (
    <section ref={root} aria-label="Holidays, Visas and more" className="relative">
      {/* ---------------------------------------------------------- desktop */}
      <div className="relative hidden h-[clamp(660px,100svh,960px)] lg:block">
        <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(180deg,#000_calc(100%-150px),transparent)]">
          <div data-hero-photo className="absolute inset-0 will-change-transform">
            <Image
              src={HERO}
              alt="A traveller with a coral suitcase striding through a bright airport terminal"
              fill
              priority
              sizes="100vw"
              quality={85}
              className="object-cover object-[68%_42%]"
            />
          </div>
          {/* A soft sky cast over the whole photo, then scrims under the header and behind the headline */}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(160deg,rgba(130,201,227,0.34),rgba(180,223,238,0.16)_55%,rgba(68,174,212,0.14))] mix-blend-multiply" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-48 bg-[linear-gradient(180deg,rgba(218,239,246,0.85),rgba(218,239,246,0))]" />
          <div aria-hidden className="absolute inset-y-0 left-0 w-[62%] bg-[linear-gradient(90deg,rgba(218,239,246,0.95)_0%,rgba(205,233,243,0.86)_38%,rgba(180,223,238,0)_100%)]" />
        </div>

        {/* The frame: inset white border, photo continues outside it */}
        <div
          data-hero-frame
          aria-hidden
          className="pointer-events-none absolute inset-x-6 bottom-[104px] top-4 rounded-[40px] border-[6px] border-snow/95 shadow-[0_0_0_1px_rgba(10,30,43,0.04),inset_0_0_0_1px_rgba(10,30,43,0.04)]"
        />

        {/* Headline, inside the frame, clear of the header and the tabs */}
        <div className="absolute left-[calc(1.5rem+6px)] top-[calc(1rem+6px+88px)] w-[52%] px-[clamp(2rem,4vw,4.5rem)] pt-[clamp(1rem,4svh,3.5rem)]">
          {headline("hero-title")}
          {lead}
        </div>

        {/* Chips beside the traveller: only when there is height to spare */}
        <ul aria-label="What we arrange" className="pointer-events-none absolute inset-0 [@media(max-height:639px)]:hidden">
          {[
            { label: "Visa documentation and appointments", style: { left: "57%", top: "30%" } },
            { label: "Flights, hotels, insurance", style: { left: "55%", top: "52%" } },
            { label: "Tours and holidays", style: { left: "80%", top: "44%" } },
          ].map((c) => (
            <li key={c.label} data-hero-chip className="glass glass-strong absolute inline-flex h-11 items-center gap-2.5 whitespace-nowrap rounded-pill pl-3 pr-4 text-[0.95rem] font-bold text-deep shadow-md [--glass-fill:rgba(254,253,254,0.94)]" style={c.style}>
              <span aria-hidden className="size-2.5 rotate-45 rounded-[2px] bg-coral-500" />
              {c.label}
            </li>
          ))}
        </ul>

        {/* Experience stat, bottom right inside the frame */}
        <div
          data-hero-badge
          className="glass glass-strong absolute bottom-[calc(104px+6px+7.5rem)] right-[calc(1.5rem+6px+2rem)] flex items-center gap-3.5 rounded-lg px-5 py-4 [@media(max-height:739px)]:hidden"
        >
          {/* Optical centring: the numeral line box is trimmed to its cap height so it centres against the two-line label. */}
          <span className="font-data text-[3rem] font-semibold leading-[0.75] text-deep [text-box:trim-both_cap_alphabetic]">
            {site.yearsExperience}<span className="text-coral-600">+</span>
          </span>
          <span className="text-[0.95rem] font-bold leading-[1.15] text-ink-800">
            years
            <br />
            in travel
          </span>
        </div>

        {/* Enquiry: tabs inside the frame, bar across its bottom edge */}
        <div data-hero-bar className="absolute inset-x-0 bottom-[60px] z-10 mx-auto w-full max-w-[1200px] px-10">
          <EnquiryForm variant="bar" source="home-hero" listenToRequests />
        </div>
      </div>

      {/* ---------------------------------------------------------- phones and tablets */}
      <div className="lg:hidden">
        <div className="relative h-[clamp(320px,50svh,560px)]">
          <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(180deg,#000_calc(100%-40px),transparent)]">
          <div data-hero-photo className="absolute inset-0 will-change-transform">
            <Image
              src={HERO}
              alt="A traveller with a coral suitcase striding through a bright airport terminal"
              fill
              priority
              sizes="100vw"
              quality={80}
              className="object-cover object-[74%_38%]"
            />
          </div>
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(160deg,rgba(130,201,227,0.3),rgba(180,223,238,0.12))] mix-blend-multiply" />
          {/* Same clear top as desktop: a soft sky scrim so the logo and menu read on the photo. */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-36 bg-[linear-gradient(180deg,rgba(218,239,246,0.9),rgba(218,239,246,0.55)_45%,rgba(218,239,246,0))]" />
          </div>
          <div data-hero-frame aria-hidden className="pointer-events-none absolute inset-x-2.5 bottom-6 top-2.5 rounded-[28px] border-4 border-snow/95" />
        </div>
        <div className="relative px-5 pt-3 sm:px-8">
          {headline("hero-title-phone")}
          {lead}
        </div>
        <div className="relative z-10 mt-6 px-2.5 sm:mx-auto sm:max-w-xl">
          <EnquiryForm
            variant="stack"
            source="home-hero"
            listenToRequests
            heading={
              <h2 className="mb-4 text-[1.6rem] font-extrabold leading-tight">
                Where do you <span className="charm text-sky-700">want</span> to go?
              </h2>
            }
          />
        </div>
      </div>
    </section>
  );
}
