import Link from "next/link";
import { RevealText } from "@vizamore/ui";
import { site } from "@/config/site";

/** Who we are, said once, large, on a sky panel with a coral edge. */
export function Statement() {
  return (
    <section aria-labelledby="statement-title" className="section">
      <div className="container-vz">
        <div className="relative isolate overflow-hidden rounded-xl px-6 py-[clamp(2rem,7svh,6rem)] shadow-lg sm:px-12 lg:px-20">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(150deg,var(--color-snow)_0%,var(--color-sky-100)_55%,var(--color-sky-200)_100%)]" aria-hidden />
          <div className="absolute inset-y-0 left-0 w-2 bg-coral-500" aria-hidden />
          <RevealText as="h2" className="max-w-[22ch] text-[max(1.6rem,min(clamp(2rem,1.2rem+3vw,4rem),6.4svh))] font-extrabold leading-[1.06] tracking-[-0.02em] text-deep lg:max-w-[28ch]">
            <span id="statement-title">
              A <span className="charm text-coral-700">Dubai</span> team with more than {site.yearsExperience} years in travel, on the other end of one phone call.
            </span>
          </RevealText>
          <p className="mt-[clamp(0.75rem,2.5svh,1.5rem)] max-w-[52ch] text-[max(1rem,min(1.125rem,2.4svh))] leading-relaxed text-ink-800">
            You talk to one consultant from the first call to the day you fly. They know the embassy rules, the airlines and the hotels, and they answer your questions before you have to ask.
          </p>
          <Link href="/about" className="mt-[clamp(1rem,3svh,2rem)] inline-flex h-12 items-center gap-2 rounded-pill bg-deep px-6 font-bold text-snow transition-colors hover:bg-ink-800 focus-visible:shadow-[var(--focus-ring)]">
            About Vizamore
          </Link>
        </div>
      </div>
    </section>
  );
}
