import type { Metadata } from "next";
import { FeaturedOrder, SectionForm } from "@/components/admin/content-forms";
import { PageHead, Panel } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import type { Section } from "@/lib/types";

export const metadata: Metadata = { title: "Homepage" };
const FIELDS: Record<string, React.ComponentProps<typeof SectionForm>["fields"]> = {
  announcement: { heading: false }, hero: { cta: true, cta2: true, media: true }, hero_gift: { cta: true, cta2: true }, hero_warranty: { cta: true, cta2: true, media: true }, trust: { heading: false, body: false, items: "short" }, featured: { cta: true }, finder: { cta: true }, why: { items: "long" }, reviews: { cta: true, items: "long", media: true }, sound: { media: true }, valvetronic: { cta: true, media: true }, arrivals: { cta: true }, spotlight: { heading: false, body: false },
};
export default async function HomepageAdmin() {
  const { admin, db } = await requireAdmin("content");
  const [sections, featured] = await Promise.all([db.from("page_sections").select("*, media(*)").eq("page", "home").not("key", "in", "(why,transform,gallery,finder)").order("sort_order"), db.from("products").select("id, name, status").eq("is_featured", true).order("featured_order").order("name")]);
  if (sections.error) throw new Error(sections.error.message);
  return (
    <>
      <PageHead title="Homepage" text="Open a section to change its words, pictures and buttons. Category pictures are changed under Categories. Videos you add to exhaust products also appear in the exhaust section. Customer reviews appear once you have approved real ones."><a href="/" target="_blank" className="btn btn-outline">View Homepage</a></PageHead>
      <div className="space-y-3">{(sections.data as unknown as Section[]).map((s) => <SectionForm key={s.key} section={s} fields={FIELDS[s.key] ?? {}} canUpload={admin.can("media")} />)}</div>
      {admin.can("products") && <Panel title="Featured product order" text="Switch “Featured” on or off for each product in the Products list." className="mt-6">{featured.data?.length ? <FeaturedOrder products={featured.data} /> : <p>No featured products yet. The homepage shows your newest products instead.</p>}</Panel>}
    </>
  );
}
