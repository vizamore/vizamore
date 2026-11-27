import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";

export const metadata: Metadata = {
  title: "Travel insurance",
  description: "Travel insurance for the countries and dates you pick, including policies that meet Schengen visa rules.",
};

export default function InsurancePage() {
  return (
    <ServicePage
      service="insurance"
      crumb={{ href: "/insurance", label: "Travel insurance" }}
      title="Travel insurance, sorted before you fly"
      lead="Pick the countries and the dates. We arrange cover that fits the trip and, where a visa asks for it, the embassy's rules."
      formTitle="Ask about insurance"
      image="/images/visas/visa-boarding.jpg"
      imageAlt="Passport and boarding pass"
      pointsTitle="What happens after you ask"
      points={[
        { title: "We check what your trip needs", body: "Destinations, dates, ages and any visa that sets a minimum cover." },
        { title: "Clear options", body: "What each policy covers and what it doesn't, before you pay anything." },
        { title: "Policy documents by email", body: "Ready to print or upload with a visa application." },
        { title: "Help if you need to claim", body: "Your consultant tells you who to call and what to keep." },
      ]}
      siblings={[
        { href: "/visas", label: "Visas", line: "Applications prepared with you" },
        { href: "/flights", label: "Flights", line: "Fares compared for your route" },
      ]}
    />
  );
}
