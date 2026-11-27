import type { Metadata } from "next";
import { TrackOrSignIn } from "@/components/account/track-or-sign-in";

export const metadata: Metadata = {
  title: "Track your enquiry",
  description: "Follow your Vizamore enquiry with its reference and phone number, or sign in with your email.",
  robots: { index: false },
};

export default function TrackPage() {
  return <TrackOrSignIn />;
}
