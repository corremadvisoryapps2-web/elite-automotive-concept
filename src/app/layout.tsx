import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/env";
import "./globals.css";

const orbitron = localFont({ src: "../fonts/orbitron-latin-700-normal.woff2", weight: "700", variable: "--font-orbitron" });
const rajdhani = localFont({ src: [{ path: "../fonts/rajdhani-latin-600-normal.woff2", weight: "600" }, { path: "../fonts/rajdhani-latin-700-normal.woff2", weight: "700" }], variable: "--font-rajdhani" });
const inter = localFont({ src: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-inter" });

export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: "Elite Automotive Concepts" };
export const viewport: Viewport = { themeColor: "#050505", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${orbitron.variable} ${rajdhani.variable} ${inter.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
