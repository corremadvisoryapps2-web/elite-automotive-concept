import type { Metadata } from "next";
import { FeaturedOrder, SectionForm } from "@/components/admin/content-forms";
import { PageHead, Panel } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import type { Media, Section, SectionItem } from "@/lib/types";

export const metadata: Metadata = { title: "Homepage" };
const FIELDS: Record<string, React.ComponentProps<typeof SectionForm>["fields"]> = {
  announcement: { heading: false }, hero: { cta: true, cta2: true, media: true }, hero_gift: {}, story: { cta: true, items: "long" }, garage: { cta: true }, trust: { heading: false, body: false, items: "short" }, featured: { cta: true }, finder: { cta: true }, machine: {}, transform: { compare: true }, why: { items: "long" }, reviews: { cta: true, items: "long", media: true }, sound: {}, valvetronic: { cta: true, media: true }, collections: { cta: true }, arrivals: { cta: true }, spotlight: { heading: false, body: false, spotlight: true },
};
export default async function HomepageAdmin() {
  const { admin, db } = await requireAdmin("content");
  const [sections, featured, published] = await Promise.all([db.from("page_sections").select("*, media(*)").eq("page", "home").not("key", "in", "(why,gallery,hero_warranty)").order("sort_order"), db.from("products").select("id, name, status").eq("is_featured", true).order("featured_order").order("name"), db.from("products").select("name, slug, product_media(is_cover, sort_order, role, media(*))").eq("status", "published").order("name")]);
  if (sections.error) throw new Error(sections.error.message);
  const beforeId = (sections.data.find((x) => x.key === "transform")?.items as SectionItem[] | undefined)?.[0]?.media_id;
  const before = beforeId ? (await db.from("media").select("*").eq("id", beforeId).limit(1)).data?.[0] ?? null : null;
  const choices = (published.data ?? []).map((p) => ({ name: p.name, slug: p.slug, photos: p.product_media.filter((m) => m.role === "photo" && m.media?.kind === "image").sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order).map((m) => m.media as Media) })).filter((p) => p.photos.length);
  return (
    <>
      <PageHead title="Homepage" text="Open a section to change its words, pictures and buttons. Category pictures are changed under Categories. Videos you add to exhaust products also appear in the exhaust section. Customer reviews appear once you have approved real ones."><a href="/" target="_blank" className="btn btn-outline">View Homepage</a></PageHead>
      <div className="space-y-3">{(sections.data as unknown as Section[]).map((s) => <SectionForm key={s.key} section={s} fields={FIELDS[s.key] ?? {}} canUpload={admin.can("media")} before={s.key === "transform" ? before : undefined} choices={s.key === "spotlight" ? choices : undefined} />)}</div>
      {admin.can("products") && <Panel title="Featured product order" text="Switch “Featured” on or off for each product in the Products list." className="mt-6">{featured.data?.length ? <FeaturedOrder products={featured.data} /> : <p>No featured products yet. The homepage shows your newest products instead.</p>}</Panel>}
    </>
  );
}
