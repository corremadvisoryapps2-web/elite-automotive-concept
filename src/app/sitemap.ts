import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { getBuilds, getCarPages, getCollections, getMenuCategories, getPublishedPolicySlugs } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { publicDb } from "@/lib/supabase/public";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [menu, policies, cars, builds, collections, { data: products }] = await Promise.all([getMenuCategories(), getPublishedPolicySlugs(), getCarPages(), getBuilds(), getCollections(), publicDb.from("products").select("slug, updated_at").order("updated_at", { ascending: false }).limit(1000)]);
  return [
    ...["", "/products", "/new-arrivals", "/about", "/contact", "/faq", "/cars", "/guides", "/wholesale", "/build-your-car", ...policies.map((p) => `/${p}`)].map((p) => ({ url: SITE_URL + p })),
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated })),
    ...(builds.length ? [{ url: `${SITE_URL}/garage` }] : []), ...builds.map((b) => ({ url: `${SITE_URL}/garage/${b.slug}`, lastModified: b.updated_at })),
    ...(collections.length ? [{ url: `${SITE_URL}/collections` }] : []), ...collections.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, lastModified: c.updated_at })),
    ...cars.map((c) => ({ url: `${SITE_URL}/cars/${c.slug}` })),
    ...menu.flatMap((c) => [c, ...c.children]).map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, lastModified: c.updated_at })),
    ...(products ?? []).map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: p.updated_at })),
  ];
}
