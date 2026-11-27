import Link from "next/link";
import { TrackSwitcher } from "./track-switcher";

/**
 * One page, one form for both ways in: the reference and phone number from an
 * enquiry, or an email code for people who signed up. Used by /track and
 * /account/sign-in; both open on Email.
 */
export function TrackOrSignIn({ initial = "email" }: { initial?: "phone" | "email" }) {
  return (
    <section className="container-vz grid items-start gap-10 pb-28 pt-28 sm:pt-32 lg:grid-cols-[1fr_30rem] lg:pt-40">
      <div>
        <h1 className="text-[clamp(2.2rem,1.4rem+3vw,3.8rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">
          Track your <span className="charm text-coral-700">enquiry</span>
        </h1>
        <ul className="mt-5 grid max-w-[52ch] gap-3 text-lg leading-relaxed text-ink-700">
          <li>Already signed up? Sign in with your email and we&apos;ll send you a code.</li>
          <li>Remember the reference and the phone number you gave us? Switch to Reference and phone and track it with those.</li>
          <li>
            Haven&apos;t sent an enquiry yet?{" "}
            <Link href="/" className="link font-bold">
              Place one first
            </Link>
            , then come back here.
          </li>
        </ul>
      </div>
      <TrackSwitcher initial={initial} />
    </section>
  );
}
