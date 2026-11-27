import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";

export const metadata: Metadata = {
  title: "Hotels",
  description: "Hotel bookings in any city. Tell Vizamore where, when and for how long, and get a shortlist that fits the trip.",
};

export default function HotelsPage() {
  return (
    <ServicePage
      service="hotel"
      crumb={{ href: "/hotels", label: "Hotels" }}
      title="Hotels that fit the trip"
      lead="Tell us the city, the dates and how long you're staying. We shortlist hotels for the area, the budget and who you're travelling with."
      formTitle="Ask about a hotel"
      image="/images/destinations/switzerland-1.jpg"
      imageAlt="Lakeside hotel in Switzerland"
      pointsTitle="What happens after you ask"
      points={[
        { title: "We ask what matters to you", body: "Area, room type, breakfast, family rooms, walking distance to what you came for." },
        { title: "You choose from a short list", body: "Three or four good options with prices for your exact dates." },
        { title: "Bookings in your name", body: "Confirmation goes to your email, ready for your visa file if you need one." },
        { title: "Changes through one person", body: "Dates move? The same consultant handles it." },
      ]}
      siblings={[
        { href: "/flights", label: "Flights", line: "Fares compared for your route" },
        { href: "/insurance", label: "Travel insurance", line: "Cover for the whole trip" },
      ]}
    />
  );
}
