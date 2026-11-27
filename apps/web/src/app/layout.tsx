import type { Metadata, Viewport } from "next";
import { Charm, Nunito, Signika } from "next/font/google";
import { MotionProvider, ToastProvider } from "@vizamore/ui";
import { site } from "@/config/site";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800"], style: ["normal", "italic"], variable: "--font-nunito", display: "swap" });
const charm = Charm({ subsets: ["latin"], weight: ["700"], variable: "--font-charm", display: "swap" });
const signika = Signika({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-signika", display: "swap" });

// Sub-path when the review build is served from GitHub Pages (empty on the live site).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Vizamore | Holidays, Visas and more", template: "%s | Vizamore" },
  description: site.description,
  applicationName: "Vizamore",
  // Static file in public/ (relative URLs inside, so it also works under a GitHub Pages sub-path).
  manifest: `${BASE}/manifest.webmanifest`,
  icons: {
    icon: [{ url: `${BASE}/brand/favicon.svg`, type: "image/svg+xml" }, { url: `${BASE}/brand/favicon.ico`, sizes: "48x48" }],
    apple: `${BASE}/brand/apple-touch-icon.png`,
  },
  openGraph: { type: "website", siteName: "Vizamore", locale: "en_AE", images: [{ url: "/images/hero/airport-runner.jpg", width: 1672, height: 941 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0593C6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AE" className={`${nunito.variable} ${charm.variable} ${signika.variable}`}>
      <body>
        <MotionProvider>
          <ToastProvider>{children}</ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
