"use client";

import Link from "@/components/site/link";
import { RevealText } from "@vizamore/ui";
import { site } from "@/config/site";
import { useTr } from "@/i18n/client";

/** Who we are, said once, large, on a sky panel with a sky edge. */
export function Statement() {
  const t = useTr();
  const years = site.yearsExperience;
  return (
    <section aria-labelledby="statement-title" className="section">
      <div className="container-vz">
        <div className="relative isolate overflow-hidden rounded-xl px-6 py-[clamp(2rem,7svh,6rem)] shadow-lg sm:px-12 lg:px-20">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(150deg,var(--color-snow)_0%,var(--color-sky-100)_55%,var(--color-sky-200)_100%)]" aria-hidden />
          <div className="absolute inset-y-0 start-0 w-2 bg-sky-500" aria-hidden />
          <RevealText as="h2" className="max-w-[22ch] text-[max(1.5rem,min(clamp(1.85rem,1.1rem+2.6vw,3.5rem),5.8svh))] font-extrabold leading-[1.06] tracking-[-0.02em] text-deep lg:max-w-[28ch]">
            <span id="statement-title">
              {t("A Dubai team with more than", "فريق في دبي لديه أكثر من")}{" "}
              <span className="charm normal-case text-sky-700">{t(`${years} years in travel`, `${years} سنوات في السفر`)}</span>
              {t(", on the other end of one phone call.", "، على بُعد مكالمة واحدة.")}
            </span>
          </RevealText>
          <p className="mt-[clamp(0.75rem,2.5svh,1.5rem)] max-w-[52ch] text-[max(1rem,min(1.125rem,2.4svh))] leading-relaxed text-ink-800">
            {t(
              "You talk to one consultant from the first call to the day you fly. They know the embassy rules, the airlines and the hotels, and they answer your questions before you have to ask.",
              "تتحدث إلى مستشار واحد من أول مكالمة حتى يوم سفرك. يعرف شروط السفارات وشركات الطيران والفنادق، ويجيب عن أسئلتك قبل أن تسألها.",
            )}
          </p>
          <Link href="/about" className="mt-[clamp(1rem,3svh,2rem)] inline-flex h-12 items-center gap-2 rounded-pill bg-deep px-6 font-bold text-snow transition-colors hover:bg-ink-800 focus-visible:shadow-[var(--focus-ring)]">
            {t("About Vizamore", "عن فيزامور")}
          </Link>
        </div>
      </div>
    </section>
  );
}
