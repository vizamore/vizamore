"use client";

import Link from "@/components/site/link";
import { buttonClass } from "@vizamore/ui";
import { Chibi } from "@/components/chibi";
import { useTr } from "@/i18n/client";

export default function NotFound() {
  const t = useTr();
  return (
    <section className="container-vz flex min-h-[80vh] flex-col items-center justify-center pb-24 pt-32 text-center">
      <Chibi n="085" width={150} />
      <h1 className="mt-6 text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-tight">{t("This page has wandered off", "يبدو أن هذه الصفحة ضلّت طريقها")}</h1>
      <p className="lead mx-auto mt-4">
        {t(
          "The link may be old, or the page has moved. Try the home page, or tell us where you want to go.",
          "ربما الرابط قديم أو انتقلت الصفحة. جرّب الصفحة الرئيسية، أو أخبرنا إلى أين تريد الذهاب.",
        )}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClass("primary", "lg")}>
          {t("Back to home", "العودة إلى الرئيسية")}
        </Link>
        <Link href="/contact" className={buttonClass("secondary", "lg")}>
          {t("Contact us", "تواصل معنا")}
        </Link>
      </div>
    </section>
  );
}
