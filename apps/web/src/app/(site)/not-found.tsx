import Link from "next/link";
import { buttonClass } from "@vizamore/ui";
import { Chibi } from "@/components/chibi";

export default function NotFound() {
  return (
    <section className="container-vz flex min-h-[80vh] flex-col items-center justify-center pb-24 pt-32 text-center">
      <Chibi n="085" width={150} />
      <h1 className="mt-6 text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-tight">This page has wandered off</h1>
      <p className="lead mx-auto mt-4">The link may be old, or the page has moved. Try the home page, or tell us where you want to go.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClass("primary", "lg")}>
          Back to home
        </Link>
        <Link href="/contact" className={buttonClass("secondary", "lg")}>
          Contact us
        </Link>
      </div>
    </section>
  );
}
