import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentCustomer } from "@/lib/session";
import { TrackOrSignIn } from "@/components/account/track-or-sign-in";

export const metadata: Metadata = { title: "Track your enquiry", robots: { index: false } };

/** Same page as /track: reference and phone, or an email code. */
export default async function SignInPage() {
  if (await currentCustomer()) redirect("/account");
  return <TrackOrSignIn />;
}
