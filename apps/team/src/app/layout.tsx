import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ToastProvider } from "@vizamore/ui";
import "./globals.css";

// Self-hosted (SIL Open Font License, files from @fontsource): builds never depend on
// reaching Google Fonts, which silently swapped in Arial-based fallbacks when offline.
const nunito = localFont({
  src: [
    { path: "./fonts/nunito-latin-wght-normal.woff2", weight: "200 1000", style: "normal" },
  ],
  variable: "--font-nunito",
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});
const momo = localFont({ src: "./fonts/momo-trust-display-latin-400-normal.woff2", weight: "400", style: "normal", variable: "--font-momo", display: "swap", fallback: ["Arial Black", "system-ui", "sans-serif"] });
const signika = localFont({ src: "./fonts/signika-latin-wght-normal.woff2", weight: "300 700", style: "normal", variable: "--font-signika", display: "swap", fallback: ["Segoe UI", "system-ui", "sans-serif"] });

export const metadata: Metadata = {
  title: { default: "Vizamore team", template: "%s | Vizamore team" },
  robots: { index: false, follow: false },
  icons: { icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }], apple: "/brand/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0A1E2B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${momo.variable} ${signika.variable}`}>
      <body className="bg-ink-50">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
