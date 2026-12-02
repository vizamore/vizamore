import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { langOf, tr } from "@/i18n/lang";
import { site } from "@/config/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/terms">): Promise<Metadata> {
  return { title: tr(await langOf(params), "Terms and conditions", "الشروط والأحكام") };
}

export default function TermsPage() {
  return (
    <LegalPage
      href="/terms"
      title="Terms and conditions"
      updated="27 November 2026"
      intro="The terms that apply when you use vizamore.com, send us an enquiry or book a service through Vizamore."
      sections={[
        {
          id: "about",
          title: "About these terms",
          body: (
            <p>
              These terms are between you and {site.legalName}, Dubai, United Arab Emirates ({site.tradeLicence}). By using the website or our services you accept them. A specific quote or booking confirmation may add terms for that service; if they conflict, the specific terms apply.
            </p>
          ),
        },
        {
          id: "enquiries",
          title: "Enquiries and quotes",
          body: (
            <ul>
              <li>Sending an enquiry is free and doesn&apos;t commit you to anything.</li>
              <li>Prices on the website are examples or &quot;from&quot; prices. Your price is the one in the written quote we send you, valid for the time it states.</li>
              <li>A booking is confirmed only when we send a written confirmation and receive any payment due.</li>
            </ul>
          ),
        },
        {
          id: "visas",
          title: "Visa services",
          body: (
            <ul>
              <li>We advise on requirements, prepare your application with you and submit or book it on your behalf.</li>
              <li>The decision belongs to the embassy or authority alone. We can&apos;t guarantee approval or processing times, and government fees are not refundable if a visa is refused.</li>
              <li>You are responsible for giving true, complete information and genuine documents.</li>
              <li>Our service fee is charged for the work done and is [non-refundable once we have started preparing the application].</li>
            </ul>
          ),
        },
        {
          id: "bookings",
          title: "Tours, flights, hotels and insurance",
          body: (
            <ul>
              <li>We arrange these services as an agent for the airline, hotel, tour operator or insurer, whose own conditions also apply.</li>
              <li>Changes and cancellations follow the provider&apos;s rules and may cost money. We&apos;ll tell you the cost before you decide.</li>
              <li>Check that names on bookings match your passport exactly, and that your passport and visas are valid for the whole trip.</li>
            </ul>
          ),
        },
        {
          id: "payments",
          title: "Payments",
          body: <p>[Payment methods, deposit rules and refund timelines to be confirmed by Vizamore.]</p>,
        },
        {
          id: "account",
          title: "Your account",
          body: (
            <p>
              You sign in with a code we email you. Keep access to your email secure; anyone who can read it can sign in to your account. Tell us at once if you think someone else has used it.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Our liability",
          body: (
            <p>
              We take reasonable care in everything we arrange. We aren&apos;t responsible for decisions by embassies, or for delays, cancellations or failures by airlines, hotels and other providers, beyond what UAE law requires. Nothing in these terms limits liability that can&apos;t be limited by law.
            </p>
          ),
        },
        {
          id: "website",
          title: "Using the website",
          body: <p>Don&apos;t misuse the site: no automated enquiries, no attempts to access other people&apos;s accounts, no copying of our content for commercial use without permission.</p>,
        },
        {
          id: "law",
          title: "Governing law",
          body: <p>These terms are governed by the laws of the Emirate of Dubai and the federal laws of the UAE. The courts of Dubai have jurisdiction.</p>,
        },
      ]}
    />
  );
}
