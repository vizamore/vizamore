// Business details shown on the site. Values in [brackets] are placeholders
// the business must supply before launch (README.md, "Before launch").

export const site = {
  name: "Vizamore",
  legalName: "[Vizamore Travel and Tourism LLC]",
  tradeLicence: "[Trade licence no. 000000]",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://vizamore.com",
  tagline: "Visas, tours and travel, planned from Dubai",
  description:
    "Vizamore is a Dubai travel consultancy. Send one short enquiry for a visa, a tour, flights, hotels or travel insurance and a consultant calls you back.",
  city: "Dubai, United Arab Emirates",
  address: ["[Office 000, Building name]", "[Street, Area]", "Dubai, United Arab Emirates"],
  phones: [
    { label: "Visas", display: "[+971 4 000 0000]", href: "tel:+97140000000" },
    { label: "Holidays", display: "[+971 4 000 0001]", href: "tel:+97140000001" },
  ],
  whatsapp: { display: "[+971 50 000 0000]", href: "https://wa.me/971500000000" },
  email: "hello@vizamore.com",
  careersEmail: "careers@vizamore.com",
  hours: "[Sunday to Friday, 9:00 to 19:00]",
  socials: [
    { label: "Instagram", href: "https://instagram.com/[vizamore]" },
    { label: "Facebook", href: "https://facebook.com/[vizamore]" },
    { label: "LinkedIn", href: "https://linkedin.com/company/[vizamore]" },
    { label: "TikTok", href: "https://tiktok.com/@[vizamore]" },
    { label: "X", href: "https://x.com/[vizamore]" },
  ],
  /** Confirmed by the business. */
  yearsExperience: 10,
};

export const nav = [
  { href: "/visas", label: "Visas", ar: "التأشيرات" },
  { href: "/tours", label: "Tours", ar: "الرحلات" },
  { href: "/flights", label: "Flights & hotels", ar: "طيران وفنادق" },
  { href: "/about", label: "About", ar: "من نحن" },
  { href: "/careers", label: "Careers", ar: "الوظائف" },
];

/** Arabic versions of the business details above (placeholders stay as they are). */
export const siteAr = {
  city: "دبي، الإمارات العربية المتحدة",
  phoneLabels: { Visas: "التأشيرات", Holidays: "العطلات" } as Record<string, string>,
  hours: "[من الأحد إلى الجمعة، 9:00 إلى 19:00]",
};
