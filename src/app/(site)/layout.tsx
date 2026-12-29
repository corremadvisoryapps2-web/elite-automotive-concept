import type { Metadata } from "next";
import { GoogleAnalytics, VisitTracker } from "@/components/site/analytics";
import { Announcement } from "@/components/site/announcement";
import { AskMcQueen } from "@/components/site/ask";
import { ContactProvider } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/site/json-ld";
import { logoOf } from "@/components/site/logo-data";
import { askReady } from "@/lib/ai-text";
import { getBuilds, getMenuCategories, getSections, getSettings } from "@/lib/data";
import { thumbUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/env";
import { businessData } from "@/lib/structured";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return s.google_site_verification ? { verification: { google: s.google_site_verification } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, tree, sections, builds] = await Promise.all([getSettings(), getMenuCategories(), getSections("home"), getBuilds()]);
  const logo = logoOf(settings);
  const nav = tree.map((c) => ({ name: c.name, slug: c.slug, photo: thumbUrl(c.media, 480), children: c.children.map((s) => ({ name: s.name, slug: s.slug })) }));
  const announcement = sections.announcement?.body.split("|").map((s) => s.trim()).filter(Boolean) ?? [];
  return (
    <ContactProvider siteUrl={SITE_URL} info={{ whatsapp: settings.whatsapp_number, instagram: settings.instagram_username, phone: settings.phone_number }}>
      <a href="#main" className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Skip to content</a>
      <Announcement items={announcement} />
      <Header categories={nav} logo={logo} name={settings.company_name} finder={!!sections.finder} garage={builds.length > 0} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} categories={tree} logo={logo} garage={builds.length > 0} />
      {askReady() && <AskMcQueen />}
      <VisitTracker />
      {settings.ga4_id && <GoogleAnalytics id={settings.ga4_id} />}
      <JsonLd data={businessData(settings)} />
    </ContactProvider>
  );
}
