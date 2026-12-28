import "server-only";
import type { Metadata } from "next";
import { SITE_URL } from "./env";
import { truncate } from "./format";

const DEFAULT_IMAGE = { url: "/brand/share.jpg", width: 1200, height: 630, alt: "Elite Automotive Concepts" };

export function pageMeta({ title, description, path, image, absolute, noindex }: { title: string; description: string; path: string; image?: { url: string; alt: string } | null; absolute?: boolean; noindex?: boolean }): Metadata {
  const fullTitle = absolute ? title : `${title} | Elite Automotive${title.length > 38 ? "" : " Concepts"}`;
  const text = truncate(description, 200);
  const images = [image ?? DEFAULT_IMAGE];
  return {
    title: { absolute: fullTitle }, description: text, alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: { type: "website", siteName: "Elite Automotive Concepts", locale: "en_IN", url: `${SITE_URL}${path}`, title: fullTitle, description: text, images },
    twitter: { card: "summary_large_image", title: fullTitle, description: text, images },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
