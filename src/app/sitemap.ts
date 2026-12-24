import type { MetadataRoute } from "next";
import { getCategories, getPublishedPolicySlugs } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { publicDb } from "@/lib/supabase/public";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ byId }, policies, { data: products }] = await Promise.all([getCategories(), getPublishedPolicySlugs(), publicDb.from("products").select("slug, updated_at").order("updated_at", { ascending: false }).limit(1000)]);
  return [
    ...["", "/products", "/new-arrivals", "/gallery", "/about", "/contact", "/faq", ...policies.map((p) => `/${p}`)].map((p) => ({ url: SITE_URL + p })),
    ...[...byId.values()].map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, lastModified: c.updated_at })),
    ...(products ?? []).map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: p.updated_at })),
  ];
}
