import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import Script from "next/script";
import { MotionProvider, ToastProvider } from "@vizamore/ui";
import { site } from "@/config/site";
import { LangProvider } from "@/i18n/client";
import { LANGS, dirOf, htmlLangOf, isLang, localePath, tr } from "@/i18n/lang";
import "../globals.css";

// Self-hosted (SIL Open Font License, files from @fontsource): builds never depend on
// reaching Google Fonts, which silently swapped in Arial-based fallbacks when offline.
const nunito = localFont({
  src: [
    { path: "../fonts/nunito-latin-wght-normal.woff2", weight: "200 1000", style: "normal" },
    { path: "../fonts/nunito-latin-wght-italic.woff2", weight: "200 1000", style: "italic" },
  ],
  variable: "--font-nunito",
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});
// Momo Trust Display (the accent word) blocks briefly instead of swapping: one accent word
// should appear once, in its own face, not jump from a fallback.
const momo = localFont({ src: "../fonts/momo-trust-display-latin-400-normal.woff2", weight: "400", style: "normal", variable: "--font-momo", display: "block", fallback: ["Arial Black", "system-ui", "sans-serif"] });
const signika = localFont({ src: "../fonts/signika-latin-wght-normal.woff2", weight: "300 700", style: "normal", variable: "--font-signika", display: "swap", fallback: ["Segoe UI", "system-ui", "sans-serif"] });
// Arabic: Tajawal for text (paired with Nunito, which has no Arabic letters) and
// Aref Ruqaa for the accent word. Arabic-only subsets, loaded when Arabic text renders.
const tajawal = localFont({
  src: [
    { path: "../fonts/tajawal-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/tajawal-arabic-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/tajawal-arabic-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/tajawal-arabic-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-tajawal",
  display: "swap",
  preload: false,
  // No fallbacks of its own: Latin letters must fall through to Nunito (see globals.css).
  fallback: [],
  adjustFontFallback: false,
});
const ruqaa = localFont({ src: "../fonts/aref-ruqaa-arabic-700-normal.woff2", weight: "700", style: "normal", variable: "--font-ruqaa", display: "block", preload: false, fallback: [], adjustFontFallback: false });

// Sub-path when the review build is served from GitHub Pages (empty on the live site).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const lang = isLang((await params).lang) ? ((await params).lang as "en" | "ar") : "en";
  return {
    metadataBase: new URL(site.url),
    title: {
      default: tr(lang, "Vizamore | Holidays, Visas and more", "فيزامور | عطلات وتأشيرات والمزيد"),
      template: tr(lang, "%s | Vizamore", "%s | فيزامور"),
    },
    description: tr(
      lang,
      site.description,
      "فيزامور مكتب استشارات سفر في دبي. أرسل طلبًا قصيرًا لتأشيرة أو رحلة سياحية أو تذاكر طيران أو فندق أو تأمين سفر، ويتصل بك مستشار.",
    ),
    applicationName: "Vizamore",
    alternates: { languages: { en: localePath("/", "en"), ar: localePath("/", "ar") } },
    // Static file in public/ (relative URLs inside, so it also works under a GitHub Pages sub-path).
    manifest: `${BASE}/manifest.webmanifest`,
    icons: {
      icon: [{ url: `${BASE}/brand/favicon.svg`, type: "image/svg+xml" }, { url: `${BASE}/brand/favicon.ico`, sizes: "48x48" }],
      apple: `${BASE}/brand/apple-touch-icon.png`,
    },
    openGraph: {
      type: "website",
      siteName: "Vizamore",
      locale: lang === "ar" ? "ar_AE" : "en_AE",
      images: [{ url: "/images/hero/airport-runner.jpg", width: 3344, height: 1882 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0593C6" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1E2B" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before first paint so someone who picked dark mode never sees a white flash.
// Light is the default; only a choice made with the header toggle changes it.
const THEME_SCRIPT = `(function(){var t="light";try{if(localStorage.getItem("vz-theme")==="dark")t="dark"}catch(e){}document.documentElement.setAttribute("data-theme",t)})();`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html
      lang={htmlLangOf(lang)}
      dir={dirOf(lang)}
      suppressHydrationWarning
      className={`${nunito.variable} ${momo.variable} ${signika.variable} ${tajawal.variable} ${ruqaa.variable}`}
    >
      <body>
        <Script id="vz-theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        <LangProvider lang={lang}>
          <MotionProvider>
            <ToastProvider>{children}</ToastProvider>
          </MotionProvider>
        </LangProvider>
      </body>
    </html>
  );
}
