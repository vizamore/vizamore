import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "@vizamore/ui/icons";
import { PageIntro } from "@/components/site/page-intro";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, message or visit Vizamore in Dubai, or send an enquiry and a consultant calls you back.",
};

export default function ContactPage() {
  const rows = [
    ...site.phones.map((p) => ({ icon: Phone, label: `${p.label} desk`, value: p.display, href: p.href, data: true })),
    { icon: MessageCircle, label: "WhatsApp", value: site.whatsapp.display, href: site.whatsapp.href, data: true },
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}`, data: false },
  ];
  return (
    <PageIntro
      crumbs={[{ href: "/contact", label: "Contact" }]}
      title="Talk to a consultant"
      lead="Call or message us, visit the office, or send an enquiry and we'll call you."
      aside={<EnquiryForm variant="stack" source="contact-page" listenToRequests heading={<h2 className="mb-4 text-2xl font-extrabold">Send an enquiry</h2>} />}
    >
      <ul className="mt-10 grid gap-3">
        {rows.map((r) => (
          <li key={r.label}>
            <a href={r.href} className="glass group flex items-center gap-4 rounded-lg px-5 py-4 transition-colors hover:bg-white" {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <r.icon aria-hidden className="size-6 shrink-0 text-sky-600" />
              <span>
                <span className="block text-sm font-semibold text-ink-600">{r.label}</span>
                <span className={r.data ? "block font-data text-xl font-semibold" : "block text-xl font-bold"}>{r.value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <address className="flex gap-3 not-italic">
          <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-sky-600" />
          <span>
            <span className="block font-bold">Office</span>
            {site.address.map((l) => (
              <span key={l} className="block text-ink-700">
                {l}
              </span>
            ))}
          </span>
        </address>
        <p className="flex gap-3">
          <Clock aria-hidden className="mt-1 size-5 shrink-0 text-sky-600" />
          <span>
            <span className="block font-bold">Opening hours</span>
            <span className="block text-ink-700">{site.hours}</span>
          </span>
        </p>
      </div>
    </PageIntro>
  );
}
