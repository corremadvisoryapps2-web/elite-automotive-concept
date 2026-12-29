import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { getBuilds, getCarPages, getMenuCategories, getPublishedPolicySlugs } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { publicDb } from "@/lib/supabase/public";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [menu, policies, cars, builds, { data: products }] = await Promise.all([getMenuCategories(), getPublishedPolicySlugs(), getCarPages(), getBuilds(), publicDb.from("products").select("slug, updated_at").order("updated_at", { ascending: false }).limit(1000)]);
  return [
    ...["", "/products", "/new-arrivals", "/about", "/contact", "/faq", "/cars", "/guides", "/wholesale", ...policies.map((p) => `/${p}`)].map((p) => ({ url: SITE_URL + p })),
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated })),
    ...(builds.length ? [{ url: `${SITE_URL}/garage` }] : []), ...builds.map((b) => ({ url: `${SITE_URL}/garage/${b.slug}`, lastModified: b.updated_at })),
    ...cars.map((c) => ({ url: `${SITE_URL}/cars/${c.slug}` })),
    ...menu.flatMap((c) => [c, ...c.children]).map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, lastModified: c.updated_at })),
    ...(products ?? []).map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: p.updated_at })),
  ];
}
