import type { Metadata } from "next";
import { GoogleAnalytics, VisitTracker } from "@/components/site/analytics";
import { Announcement } from "@/components/site/announcement";
import { ContactProvider } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/site/json-ld";
import { logoOf } from "@/components/site/logo-data";
import { getMenuCategories, getSections, getSettings } from "@/lib/data";
import { thumbUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/env";
import { instagramProfileUrl } from "@/lib/contact";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return s.google_site_verification ? { verification: { google: s.google_site_verification } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, tree, sections] = await Promise.all([getSettings(), getMenuCategories(), getSections("home")]);
  const logo = logoOf(settings);
  const nav = tree.map((c) => ({ name: c.name, slug: c.slug, photo: thumbUrl(c.media, 480), children: c.children.map((s) => ({ name: s.name, slug: s.slug })) }));
  const announcement = sections.announcement?.body.split("|").map((s) => s.trim()).filter(Boolean) ?? [];
  const sameAs = [...(settings.instagram_username ? [instagramProfileUrl(settings.instagram_username)] : []), ...(settings.social_links as { url: string }[]).map((l) => l.url)];
  return (
    <ContactProvider siteUrl={SITE_URL} info={{ whatsapp: settings.whatsapp_number, instagram: settings.instagram_username, phone: settings.phone_number }}>
      <a href="#main" className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Skip to content</a>
      <Announcement items={announcement} />
      <Header categories={nav} logo={logo} name={settings.company_name} finder={!!sections.finder} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} categories={tree} logo={logo} />
      <VisitTracker />
      {settings.ga4_id && <GoogleAnalytics id={settings.ga4_id} />}
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Organization", name: settings.company_name, url: SITE_URL, logo: `${SITE_URL}/brand/logo.png`, description: settings.footer_description,
        ...(sameAs.length ? { sameAs } : {}), ...(settings.email ? { email: settings.email } : {}), ...(settings.phone_number ? { telephone: settings.phone_number } : {}), ...(settings.address ? { address: settings.address } : {}),
      }} />
    </ContactProvider>
  );
}
