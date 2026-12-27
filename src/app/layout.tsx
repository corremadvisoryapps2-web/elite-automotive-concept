import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/env";
import "./globals.css";

const barlow = localFont({ src: [{ path: "../fonts/barlow-condensed-latin-600-normal.woff2", weight: "600" }, { path: "../fonts/barlow-condensed-latin-700-normal.woff2", weight: "700" }], variable: "--font-barlow" });
const inter = localFont({ src: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-inter" });
// The other files have no rupee sign, so each device would pick its own.
const rupee = localFont({ src: "../fonts/inter-rupee-wght-normal.woff2", weight: "100 900", variable: "--font-rupee", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });

export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: "Elite Automotive Concepts" };
export const viewport: Viewport = { themeColor: "#050505", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${barlow.variable} ${inter.variable} ${rupee.variable}`}>
      <body>{children}</body>
    </html>
  );
}
