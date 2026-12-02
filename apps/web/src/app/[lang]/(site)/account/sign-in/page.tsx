import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentCustomer } from "@/lib/session";
import { TrackOrSignIn } from "@/components/account/track-or-sign-in";
import { langOf, localePath, tr } from "@/i18n/lang";

type Props = PageProps<"/[lang]/account/sign-in">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: tr(await langOf(params), "Track your enquiry", "تابع طلبك"), robots: { index: false } };
}

/** Same page as /track: reference and phone, or an email code. */
export default async function SignInPage({ params }: Props) {
  if (await currentCustomer()) redirect(localePath("/account", await langOf(params)));
  return <TrackOrSignIn />;
}
