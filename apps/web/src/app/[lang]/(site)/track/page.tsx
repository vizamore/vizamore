import type { Metadata } from "next";
import { TrackOrSignIn } from "@/components/account/track-or-sign-in";
import { langOf, tr } from "@/i18n/lang";

export async function generateMetadata({ params }: PageProps<"/[lang]/track">): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "Track your enquiry", "تابع طلبك"),
    description: tr(
      lang,
      "Follow your Vizamore enquiry with its reference and phone number, or sign in with your email.",
      "تابع طلبك لدى فيزامور بالرقم المرجعي ورقم الهاتف، أو سجّل الدخول ببريدك الإلكتروني.",
    ),
    robots: { index: false },
  };
}

export default function TrackPage() {
  return <TrackOrSignIn />;
}
