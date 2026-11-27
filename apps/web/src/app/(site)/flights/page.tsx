import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";

export const metadata: Metadata = {
  title: "Flights",
  description: "One way, return and group flights from Dubai. Send your route and dates and a Vizamore consultant compares fares for you.",
};

export default function FlightsPage() {
  return (
    <ServicePage
      service="flight"
      crumb={{ href: "/flights", label: "Flights" }}
      title="Flights, compared for you"
      lead="Send the route and the dates. A consultant checks fares, baggage and connections across airlines, then books the one you choose."
      formTitle="Ask about a flight"
      image="/images/places/cta-help.jpg"
      imageAlt="Arrivals hall in a busy airport"
      pointsTitle="What happens after you ask"
      points={[
        { title: "We call to confirm the details", body: "Exact dates, flexible days, cabin, baggage and who's travelling." },
        { title: "You get options, not a list of 200", body: "A short choice of fares with the trade-offs explained: price, stops, timing, baggage." },
        { title: "We book and send the tickets", body: "E-tickets go to your email. Changes later go through the same consultant." },
        { title: "Add the rest if you need it", body: "Hotel, visa and travel insurance can sit in the same enquiry." },
      ]}
      siblings={[
        { href: "/hotels", label: "Hotels", line: "Stays booked around your flights" },
        { href: "/insurance", label: "Travel insurance", line: "Cover for the whole trip" },
      ]}
    />
  );
}
