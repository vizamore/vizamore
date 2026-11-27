import type { Metadata, Viewport } from "next";
import { Charm, Nunito, Signika } from "next/font/google";
import { ToastProvider } from "@vizamore/ui";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-nunito", display: "swap" });
const charm = Charm({ subsets: ["latin"], weight: ["700"], variable: "--font-charm", display: "swap" });
const signika = Signika({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-signika", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Vizamore team", template: "%s | Vizamore team" },
  robots: { index: false, follow: false },
  icons: { icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }], apple: "/brand/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0A1E2B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${charm.variable} ${signika.variable}`}>
      <body className="bg-ink-50">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
