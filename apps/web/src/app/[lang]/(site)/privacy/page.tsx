import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { langOf, tr } from "@/i18n/lang";
import { site } from "@/config/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  return { title: tr(await langOf(params), "Privacy policy", "سياسة الخصوصية"), robots: { index: true } };
}

export default function PrivacyPage() {
  return (
    <LegalPage
      href="/privacy"
      title="Privacy policy"
      updated="27 November 2026"
      intro="How Vizamore collects, uses and protects your personal data when you use vizamore.com or work with us on a trip."
      sections={[
        {
          id: "who",
          title: "Who we are",
          body: (
            <>
              <p>
                {site.legalName} (&quot;Vizamore&quot;, &quot;we&quot;) is a travel consultancy in Dubai, United Arab Emirates, {site.tradeLicence}. We are the controller of the personal data described here.
              </p>
              <p>
                Contact us about privacy at <a href={`mailto:privacy@vizamore.com`}>privacy@vizamore.com</a> or at {site.address.join(", ")}.
              </p>
            </>
          ),
        },
        {
          id: "what",
          title: "What we collect",
          body: (
            <>
              <p>We collect only what we need to answer your enquiry and arrange your travel:</p>
              <ul>
                <li><strong>Enquiry details:</strong> the service you ask about, destinations, travel dates and your phone number.</li>
                <li><strong>Account details:</strong> your name, email address and nationality if you create an account, and the one-time codes we email you to sign in.</li>
                <li><strong>Travel documents:</strong> passport copies, photos, bank statements, employment letters and other documents you send us for a visa or booking. We ask for these by phone or email, not through the website.</li>
                <li><strong>Job applications:</strong> your name, contact details, CV and anything you write to us.</li>
                <li><strong>Technical data:</strong> your IP address and browser details, kept briefly to protect the site from abuse.</li>
              </ul>
            </>
          ),
        },
        {
          id: "why",
          title: "Why we use it",
          body: (
            <ul>
              <li>To call you back, give you advice and prepare the visa application or booking you asked for.</li>
              <li>To show you the progress of your enquiry in your account and email you when it changes.</li>
              <li>To meet our legal obligations, including accounting and the requirements of embassies, airlines and other providers.</li>
              <li>To keep the website secure and stop spam and fraud.</li>
              <li>To assess job applications.</li>
            </ul>
          ),
        },
        {
          id: "basis",
          title: "Legal basis",
          body: (
            <p>
              We process your data to take steps you ask for before a contract and to perform it, to meet legal obligations, for our legitimate interest in running and protecting our service, and with your consent where the law requires it. This follows the UAE Federal Decree-Law No. 45 of 2021 on the Protection of Personal Data and, where it applies to you, the EU and UK GDPR.
            </p>
          ),
        },
        {
          id: "sharing",
          title: "Who we share it with",
          body: (
            <>
              <p>We share your data only as needed to deliver what you asked for:</p>
              <ul>
                <li>Embassies, consulates and visa application centres, for visa applications.</li>
                <li>Airlines, hotels, transport and tour providers and insurers, for bookings.</li>
                <li>Service providers that host our systems and send our emails, under contract and only on our instructions.</li>
                <li>Authorities, when the law requires it.</li>
              </ul>
              <p>We don&apos;t sell your data and we don&apos;t use it for third-party advertising.</p>
            </>
          ),
        },
        {
          id: "transfers",
          title: "International transfers",
          body: (
            <p>
              Travel means your data goes abroad: an application for a Schengen visa goes to a European embassy, a hotel booking to the hotel. We transfer data outside the UAE only when it&apos;s needed for your trip or with suitable safeguards.
            </p>
          ),
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: (
            <ul>
              <li>Enquiries and account data: while your account is active and for [24 months] after your last enquiry.</li>
              <li>Travel documents: deleted [90 days] after your application or trip is complete, unless the law requires longer.</li>
              <li>Booking and payment records: as long as UAE accounting law requires.</li>
              <li>Job applications: [12 months], or longer if you agree.</li>
            </ul>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <>
              <p>
                You can ask us to give you a copy of your data, correct it, delete it, restrict or object to how we use it, or move it to someone else. You can withdraw consent at any time. Email <a href="mailto:privacy@vizamore.com">privacy@vizamore.com</a> and we&apos;ll reply within [30 days].
              </p>
              <p>If you&apos;re unhappy with our answer you can complain to the UAE Data Office or, if you&apos;re in the EU or UK, your local data protection authority.</p>
            </>
          ),
        },
        {
          id: "security",
          title: "Security",
          body: (
            <p>
              Our systems use encrypted connections, access is limited to staff who need it for your trip, and sign-in codes and passwords are stored as one-way hashes. No system is perfectly secure; if a breach affects you, we&apos;ll tell you and the authorities as the law requires.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: <p>We&apos;ll post any changes here with a new date. If a change is significant, we&apos;ll email account holders.</p>,
        },
      ]}
    />
  );
}
