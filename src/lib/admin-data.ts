import "server-only";
import type { sessionDb } from "./supabase/server";
import type { EditorProduct } from "@/components/admin/product-editor";
import type { Media } from "./types";

type Db = Awaited<ReturnType<typeof sessionDb>>;
const ok = <T,>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data as NonNullable<T>; };

export async function adminCategories(db: Db) {
  const rows = ok(await db.from("categories").select("id, name, parent_id").order("sort_order").order("name"));
  return rows.filter((c) => !c.parent_id).map((c) => ({ id: c.id, name: c.name, children: rows.filter((s) => s.parent_id === c.id).map(({ id, name }) => ({ id, name })) }));
}
export async function adminBrands(db: Db) {
  const rows = ok(await db.from("car_brands").select("id, name, is_luxury, models:car_models(id, name, year_from, year_to)").order("name"));
  return rows.map((b) => ({ ...b, models: [...b.models].sort((x, y) => x.name.localeCompare(y.name)) }));
}
export async function editorProduct(db: Db, id: string): Promise<EditorProduct | null> {
  const p = ok(await db.from("products").select("*, specs:product_specifications(label, value, sort_order), compat:product_compatibility(brand_id, model_id, year_from, year_to, notes), pm:product_media(role, sort_order, is_cover, media(*))").eq("id", id).limit(1))[0];
  if (!p) return null;
  return {
    id: p.id, name: p.name, sku: p.sku, slug: p.slug, category_id: p.category_id ?? "", short_description: p.short_description, description: p.description, material: p.material, colour: p.colour, finish: p.finish,
    dimensions: p.dimensions, package_contents: p.package_contents, installation_info: p.installation_info, road_use_note: p.road_use_note, road_use_status: p.road_use_status as EditorProduct["road_use_status"], road_use_evidence: p.road_use_evidence, intended_use: p.intended_use, noise_emission_info: p.noise_emission_info, certifications: p.certifications, authenticity_info: p.authenticity_info, country_of_origin: p.country_of_origin, warranty_info: p.warranty_info, shipping_info: p.shipping_info,
    stock_status: p.stock_status, status: p.status, is_universal: p.is_universal, cod_available: p.cod_available, is_featured: p.is_featured, is_new_arrival: p.is_new_arrival, price: p.price ?? "", sale_price: p.sale_price ?? "", show_price: p.show_price, price_is_from: p.price_is_from, fitting_price: p.fitting_price ?? "", installation_cost: p.installation_cost, seo_title: p.seo_title, seo_description: p.seo_description,
    specifications: p.specs.sort((a, b) => a.sort_order - b.sort_order).map(({ label, value }) => ({ label, value })),
    compatibility: p.compat.map((c) => ({ brand_id: c.brand_id, model_id: c.model_id ?? "", year_from: c.year_from ?? "", year_to: c.year_to ?? "", notes: c.notes })),
    media: p.pm.sort((a, b) => a.sort_order - b.sort_order).filter((m) => m.media).map((m) => ({ media: m.media as unknown as Media, role: m.role, is_cover: m.is_cover })),
  };
}
