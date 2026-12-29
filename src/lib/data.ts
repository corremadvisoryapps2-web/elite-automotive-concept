import "server-only";
import { compliance, ROAD_USE, roadUse } from "./compliance";
import { cache } from "react";
import { thumbUrl } from "./media";
import { carsOf } from "./structured";
import { anglesFor, PARTS } from "./car-studio";
import type { FitRule } from "./fit";
import type { PlanItem } from "./planner";
import { publicDb, publicDbLive } from "./supabase/public";
import type { Category, Media, ProductCard, PublicReview, Section, SectionItem, Settings } from "./types";

function must<T>(result: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (result.error) throw new Error(`Database request failed: ${result.error.message}`);
  return result.data as NonNullable<T>;
}

// ───────── Settings and content ─────────
export const getSettings = cache(async (): Promise<Settings> =>
  must(await publicDb.from("site_settings").select("*, logo:media(*)").eq("id", 1).single()) as Settings);

export const getSections = cache(async (page: "home" | "about" | "contact"): Promise<Record<string, Section>> => {
  const rows = must(await publicDb.from("page_sections").select("*, media(*)").eq("page", page).order("sort_order"));
  const sections = Object.fromEntries(rows.map((r) => [r.key, { ...r, items: r.items as SectionItem[] } as Section]));
  return sections;
});
export const getMedia = cache(async (id: string): Promise<Media | null> => must(await publicDb.from("media").select("*").eq("id", id).limit(1))[0] ?? null);

export const getFaqs = cache(async () => must(await publicDb.from("faqs").select("id, question, answer").order("sort_order")));
export const getPolicy = cache(async (slug: string) => must(await publicDb.from("policy_pages").select("*").eq("slug", slug).limit(1))[0] ?? null);
export const getPublishedPolicySlugs = cache(async () => must(await publicDb.from("policy_pages").select("slug")).map((p) => p.slug));

// ───────── Categories ─────────
export type CategoryNode = Category & { media: Media | null; children: Category[] };
export const getCategories = cache(async () => {
  const rows = must(await publicDb.from("categories").select("*, media(*)").order("sort_order").order("name")) as (Category & { media: Media | null })[];
  const tree: CategoryNode[] = rows.filter((c) => !c.parent_id).map((c) => ({ ...c, children: rows.filter((s) => s.parent_id === c.id) }));
  return { tree, byId: new Map(rows.map((c) => [c.id, c])), bySlug: new Map(rows.map((c) => [c.slug, c])) };
});

// ───────── Products ─────────
const CARD = "id, name, slug, short_description, stock_status, is_universal, is_featured, is_new_arrival, display_price, display_sale_price, price_is_from, material, road_use_status, road_use_evidence, rating_avg, rating_count, category_id, product_media(is_cover, sort_order, role, media(*))" as const;

type CardRow = Omit<ProductCard, "categoryName" | "cover" | "second" | "unverified"> & {
  road_use_status: string; road_use_evidence: string;
  category_id: string | null;
  product_media: { is_cover: boolean; sort_order: number; role: string; media: Media | null }[];
};
export const pickCover = (list: CardRow["product_media"]): Media | null => {
  const sorted = [...list].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order);
  return sorted.find((m) => m.media?.kind === "image")?.media ?? sorted.find((m) => m.media)?.media ?? null;
};
async function toCards(rows: CardRow[]): Promise<ProductCard[]> {
  const { byId } = await getCategories();
  return rows.map(({ product_media, category_id, road_use_status, road_use_evidence, ...p }) => {
    const category = byId.get(category_id ?? "");
    const cover = pickCover(product_media), second = pickCover(product_media.filter((m) => m.role === "photo" && m.media?.kind === "image" && m.media.id !== cover?.id));
    return { ...p, categoryName: category?.name ?? "", cover, second, unverified: roadUse({ name: p.name, road_use_status, road_use_evidence }, category?.slug ?? "") === "not_verified" };
  });
}

export type CatalogueQuery = {
  q?: string; category?: string; brand?: string; model?: string; year?: number;
  fit?: "universal" | "specific"; stock?: "in" | "out"; isNew?: boolean;
  /** Recommended follows the order of the categories in the admin panel. */ sort?: "recommended" | "newest" | "popular" | "rating" | "name_asc" | "name_desc"; page?: number;
};
export const PAGE_SIZE = 24;   // divides evenly into rows of two, three and four

export async function getCatalogue(query: CatalogueQuery): Promise<{ products: ProductCard[]; total: number }> {
  // Typed searches are endless in variety, so they skip the cache.
  const db = query.q ? publicDbLive : publicDb;
  const hits = must(await db.rpc("catalogue", {
    p_q: query.q, p_category: query.category, p_brand: query.brand, p_model: query.model, p_year: query.year,
    p_fit: query.fit, p_stock: query.stock, p_new: query.isNew || undefined, p_sort: query.sort ?? "newest",
    p_limit: PAGE_SIZE, p_offset: ((query.page ?? 1) - 1) * PAGE_SIZE,
  }));
  if (!hits.length) return { products: [], total: 0 };
  const ids = hits.map((h) => h.id);
  const rows = must(await db.from("products").select(CARD).in("id", ids)) as CardRow[];
  const cards = await toCards(rows);
  return { products: ids.map((id) => cards.find((c) => c.id === id)).filter((c): c is ProductCard => !!c), total: Number(hits[0].total) };
}

/** Published products by id. Products that were removed or hidden are left out. */
export async function getCardsById(ids: string[]): Promise<ProductCard[]> {
  return ids.length ? toCards(must(await publicDb.from("products").select(CARD).in("id", ids)) as CardRow[]) : [];
}

export async function getFeatured(limit = 8): Promise<ProductCard[]> {
  return toCards(must(await publicDb.from("products").select(CARD).eq("is_featured", true).order("featured_order").order("published_at", { ascending: false }).limit(limit)) as CardRow[]);
}

const DETAIL = `id, name, sku, slug, category_id, short_description, description, material, colour, finish, dimensions, package_contents,
  installation_info, road_use_note, warranty_info, shipping_info, stock_status, status, is_universal, cod_available, is_featured, is_new_arrival,
  road_use_status, road_use_evidence, intended_use, noise_emission_info, certifications, authenticity_info, country_of_origin,
  display_price, display_sale_price, price_is_from, installation_cost, fitting_price, seo_title, seo_description, rating_avg, rating_count, updated_at,
  product_specifications(id, label, value, sort_order),
  product_compatibility(id, year_from, year_to, notes, car_brands(name, slug), car_models(name, slug, year_from, year_to)),
  product_media(role, sort_order, is_cover, media(*))` as const;

/* eslint-disable @typescript-eslint/no-explicit-any -- works with both the visitor and the admin (preview) client */
export async function loadProduct(db: any, column: "slug" | "id", value: string) {
  const { data, error } = await db.from("products").select(DETAIL).eq(column, value).limit(1);
  if (error) throw new Error(`Database request failed: ${error.message}`);
  const row = (data as any[])[0];
  if (!row) return null;
  const by = (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order;
  row.product_specifications.sort(by);
  row.product_media.sort((a: any, b: any) => Number(b.is_cover) - Number(a.is_cover) || by(a, b));
  row.product_compatibility.sort((a: any, b: any) => a.car_brands.name.localeCompare(b.car_brands.name) || (a.car_models?.name ?? "").localeCompare(b.car_models?.name ?? ""));
  return row as ProductDetail;
}
/* eslint-enable */
export type ProductDetail = {
  id: string; name: string; sku: string; slug: string; category_id: string | null; short_description: string; description: string;
  material: string; colour: string; finish: string; dimensions: string; package_contents: string; installation_info: string;
  road_use_status: string; road_use_evidence: string; intended_use: string; noise_emission_info: string; certifications: string; authenticity_info: string; country_of_origin: string;
  road_use_note: string; warranty_info: string; shipping_info: string; stock_status: ProductCard["stock_status"]; status: string;
  is_universal: boolean; cod_available: boolean; is_featured: boolean; is_new_arrival: boolean; display_price: number | null; display_sale_price: number | null; price_is_from: boolean; installation_cost: string; fitting_price: number | null;
  seo_title: string; seo_description: string; rating_avg: number; rating_count: number; updated_at: string;
  product_specifications: { id: string; label: string; value: string }[];
  product_compatibility: { id: string; year_from: number | null; year_to: number | null; notes: string; car_brands: { name: string; slug: string }; car_models: { name: string; slug: string; year_from: number | null; year_to: number | null } | null }[];
  product_media: { role: import("./types").MediaRole; sort_order: number; is_cover: boolean; media: Media }[];
};
export const getProduct = cache((slug: string) => loadProduct(publicDb, "slug", slug));

/** Same category first, then the same main category, then products that fit the same car brand. */
export async function getRelated(product: ProductDetail, limit = 4): Promise<ProductCard[]> {
  const { byId } = await getCategories();
  const own = product.category_id ? byId.get(product.category_id) : undefined;
  const parent = own?.parent_id ? byId.get(own.parent_id) : undefined;
  const found = new Map<string, ProductCard>();
  const tries: CatalogueQuery[] = [
    ...(own ? [{ category: own.slug }] : []),
    ...(parent ? [{ category: parent.slug }] : []),
    ...product.product_compatibility.slice(0, 1).map((c) => ({ brand: c.car_brands.slug })),
  ];
  for (const query of tries) {
    if (found.size >= limit) break;
    for (const p of (await getCatalogue(query)).products) if (p.id !== product.id) found.set(p.id, p);
  }
  return [...found.values()].slice(0, limit);
}

/** Parts for the same car from other categories, for "Complete Your Build". Empty when the car is not known. */
export async function getBuild(product: ProductDetail, limit = 4): Promise<ProductCard[]> {
  const [car] = product.product_compatibility;
  if (!car) return [];
  const own = (await getCatalogue({ category: (await getCategories()).byId.get(product.category_id ?? "")?.slug, brand: car.car_brands.slug })).products.map((p) => p.id);
  const same = (await getCatalogue({ brand: car.car_brands.slug, model: car.car_models?.slug, fit: "specific" })).products.filter((p) => p.id !== product.id);
  const rest = same.filter((p) => !own.includes(p.id));
  return [...rest, ...same.filter((p) => !rest.includes(p))].slice(0, limit);
}

/** The first `pages` pages together, for "show more". Each page is fetched, and cached, on its own. */
export async function getCatalogueUpTo(query: CatalogueQuery, pages: number) {
  const parts = await Promise.all(Array.from({ length: pages }, (_, i) => getCatalogue({ ...query, page: i + 1 })));
  return { products: [...new Map(parts.flatMap((p) => p.products).map((p) => [p.id, p])).values()], total: parts[0].total };
}
/** Published products in each category, or null when there are too many to count in one request. */
export const getCategoryCounts = cache(async () => {
  const rows = must(await publicDb.from("products").select("category_id").limit(1000));
  if (rows.length === 1000) return null;
  const counts = new Map<string, number>();
  for (const { category_id: id } of rows) if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  return counts;
});

/** The categories to show in menus: ones without a published product wait until they get their first. */
export const getMenuCategories = cache(async () => {
  const [{ tree }, counts] = await Promise.all([getCategories(), getCategoryCounts()]);
  if (!counts) return tree;
  return tree.map((c) => ({ ...c, children: c.children.filter((s) => counts.has(s.id)) })).filter((c) => c.children.length || counts.has(c.id));
});

export const getVehicleOptions = cache(async () => {
  const rows = must(await publicDb.rpc("vehicle_options"));
  const brands = new Map<string, { name: string; slug: string; models: Map<string, { name: string; slug: string }>; from: number; to: number; luxury: boolean }>();
  const now = new Date().getFullYear() + 1;
  for (const r of rows) {
    const b = brands.get(r.brand_slug) ?? { name: r.brand_name, slug: r.brand_slug, models: new Map(), from: Infinity, to: 0, luxury: r.is_luxury };
    if (r.model_slug) b.models.set(r.model_slug, { name: r.model_name, slug: r.model_slug });
    if (r.year_from) { b.from = Math.min(b.from, r.year_from); b.to = Math.max(b.to, r.year_to ?? now); }
    else if (r.year_to) { b.from = Math.min(b.from, r.year_to - 10); b.to = Math.max(b.to, r.year_to); }
    brands.set(r.brand_slug, b);
  }
  return [...brands.values()].map((b) => ({
    name: b.name, slug: b.slug, luxury: b.luxury, models: [...b.models.values()],
    years: b.to ? Array.from({ length: b.to - b.from + 1 }, (_, i) => b.to - i) : [],
  }));
});
/** Cars with at least three published products made for them. Each one gets its own page at /cars/[car]. */
export const getCarPages = cache(async () => {
  const rows = must(await publicDb.from("product_compatibility").select("product_id, car_brands(name, slug), car_models(name, slug)").not("model_id", "is", null).limit(2000));
  const cars = new Map<string, { slug: string; name: string; brand: string; brandSlug: string; modelSlug: string; ids: Set<string> }>();
  for (const r of rows) {
    if (!r.car_models || !r.car_brands) continue;
    const slug = `${r.car_brands.slug}-${r.car_models.slug}`;
    const car = cars.get(slug) ?? { slug, name: `${r.car_brands.name} ${r.car_models.name}`, brand: r.car_brands.name, brandSlug: r.car_brands.slug, modelSlug: r.car_models.slug, ids: new Set<string>() };
    car.ids.add(r.product_id); cars.set(slug, car);
  }
  return [...cars.values()].filter((c) => c.ids.size >= 3).map((c) => ({ ...c, ids: [...c.ids] })).sort((a, b) => b.ids.length - a.ids.length);
});
export async function getCarProducts(ids: string[]): Promise<ProductCard[]> {
  return (await getCardsById(ids)).sort((a, b) => a.categoryName.localeCompare(b.categoryName) || a.name.localeCompare(b.name));
}
/** Every published product with what "Ask McQueen" may say about it, and the small card shown under an answer. */
export const getAskProducts = cache(async () => {
  const [{ byId }, result] = await Promise.all([getCategories(), publicDb.from("products").select(DETAIL).order("name").limit(500)]);
  return (must(result) as unknown as ProductDetail[]).map((p) => {
    const cat = byId.get(p.category_id ?? ""), category = cat?.name ?? "", facts = compliance(p, cat?.slug ?? "", ""), { name, slug, display_price, display_sale_price } = p;
    return { about: { ...p, category, cars: carsOf(p), road: facts.status ? ROAD_USE[facts.status].label : "No road-use approval claimed" }, card: { name, slug, photo: thumbUrl(pickCover(p.product_media), 240), price: display_price, sale: display_sale_price } };
  });
});
export type AskCard = Awaited<ReturnType<typeof getAskProducts>>[number]["card"];
export type VehicleOption = Awaited<ReturnType<typeof getVehicleOptions>>[number];

// ───────── Build Your Car ─────────
export type StudioProduct = { id: string; name: string; slug: string; category: string; photo: string | null; outOfStock: boolean; /** Cars it is made for. Empty for universal parts. */ cars: string[]; sound: Media | null };
export const carNames = (list: { car_brands: { name: string } | null; car_models: { name: string } | null }[]) => [...new Set(list.map((c) => [c.car_brands?.name, c.car_models?.name].filter(Boolean).join(" ")))];
/** Every published product that can be shown on a car. */
export async function getStudioProducts(): Promise<StudioProduct[]> {
  const [{ byId }, rows] = await Promise.all([getCategories(), publicDb.from("products").select("id, name, slug, category_id, stock_status, is_universal, product_media(is_cover, sort_order, role, media(*)), product_compatibility(car_brands(name), car_models(name))").order("name").limit(500).then(must)]);
  const order = PARTS.flatMap((p) => p.categories);
  return rows.flatMap((p) => {
    const category = byId.get(p.category_id ?? "")?.slug ?? "", media = p.product_media as CardRow["product_media"], photos = media.filter((m) => m.role === "photo" && m.media?.kind === "image");
    if (!photos.length || !anglesFor(category, p.name).length) return [];
    return [{ id: p.id, name: p.name, slug: p.slug, category, photo: thumbUrl(pickCover(photos), 200), outOfStock: p.stock_status === "out_of_stock", cars: p.is_universal ? [] : carNames(p.product_compatibility), sound: media.find((m) => m.role === "exhaust_sound" && m.media?.kind === "video")?.media ?? null }];
  }).sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
}

// ───────── Reviews ─────────
const REVIEW = "id, customer_name, rating, title, body, vehicle, is_verified_purchase, admin_response, created_at, photos:review_photos(id, path, width, height, sort_order)" as const;

export async function getProductReviews(productId: string) {
  const [list, ratings] = await Promise.all([
    publicDb.from("reviews").select(REVIEW).eq("product_id", productId).order("created_at", { ascending: false }).limit(50),
    publicDb.from("reviews").select("rating").eq("product_id", productId).limit(1000),
  ]);
  const counts = [0, 0, 0, 0, 0];
  for (const r of must(ratings)) counts[r.rating - 1]++;
  return { reviews: must(list) as PublicReview[], counts };
}
export async function getLatestReviews(limit = 6): Promise<PublicReview[]> {
  return must(await publicDb.from("reviews").select(`${REVIEW}, product:products(name, slug)`).gte("rating", 1).order("created_at", { ascending: false }).limit(limit)) as unknown as PublicReview[];
}

// ───────── Exhaust videos ─────────
export type Clip = { id: string; title: string; media: Media; /** Worth listening to, not only watching. */ sound: boolean; product: { id: string; name: string; slug: string } | null };
/** The homepage's exhaust videos: its own first (kept in gallery_items), then the exhaust videos added to products. Sounds come before demonstrations. */
export async function getExhaustClips(): Promise<Clip[]> {
  const [own, added, { tree }] = await Promise.all([
    publicDb.from("gallery_items").select("id, title, media:media!gallery_items_media_id_fkey(*), gallery_categories!inner(slug)").eq("gallery_categories.slug", "exhaust-sound").order("sort_order").order("created_at", { ascending: false }).limit(20).then(must),
    publicDb.from("product_media").select("role, media(*), products(id, name, slug, category_id)").neq("role", "photo").order("sort_order").limit(200).then(must),
    getCategories(),
  ]);
  const range = tree.find((c) => c.slug === "exhaust-and-performance");
  const exhaustIds = new Set([range?.id, ...(range?.children.map((c) => c.id) ?? [])]);
  const isClip = (m: Media | null) => !!m && m.kind !== "image";
  return [
    ...(own as unknown as { id: string; title: string; media: Media | null }[]).filter((i) => isClip(i.media)).map((i) => ({ id: i.id, title: i.title || i.media!.title, media: i.media!, sound: true, product: null })),
    ...(added as unknown as { role: string; media: Media | null; products: { id: string; name: string; slug: string; category_id: string } | null }[])
      .filter((c) => c.products && isClip(c.media) && (c.role === "exhaust_sound" || exhaustIds.has(c.products.category_id)))
      .map((c) => ({ id: c.media!.id, title: c.media!.title || c.products!.name, media: c.media!, sound: c.role === "exhaust_sound", product: { id: c.products!.id, name: c.products!.name, slug: c.products!.slug } })),
  ].filter((c, i, list) => list.findIndex((x) => x.media.id === c.media.id) === i).sort((a, b) => Number(b.sound) - Number(a.sound)).slice(0, 7);
}

// ───────── The Elite Garage ─────────
export type Build = Omit<import("./types").Row<"builds">, "has_consent" | "is_published" | "before_media_id" | "after_media_id" | "video_id" | "install_video_id"> & { before: Media | null; after: Media; video: Media | null; installVideo: Media | null };
/** Real customer cars that the owner published, newest first. */
export const getBuilds = cache(async (): Promise<Build[]> => {
  const rows = must(await publicDb.from("builds").select("*, before:media!builds_before_media_id_fkey(*), after:media!builds_after_media_id_fkey(*), video:media!builds_video_id_fkey(*), installVideo:media!builds_install_video_id_fkey(*)").eq("is_published", true).order("created_at", { ascending: false }).limit(200)) as unknown as Build[];
  return rows.filter((b) => b.after);
});

// ───────── Collections ─────────
export type Collection = import("./types").Row<"collections"> & { media: Media | null };
export const getCollections = cache(async (): Promise<Collection[]> =>
  must(await publicDb.from("collections").select("*, media(*)").eq("is_published", true).order("sort_order").order("name")) as unknown as Collection[]);

const RULES = "is_universal, product_compatibility(year_from, year_to, notes, car_brands(name, slug), car_models(name, slug, year_from, year_to))" as const;
type RuleRow = Pick<ProductDetail["product_compatibility"][number], "year_from" | "year_to" | "notes" | "car_brands" | "car_models">;
export const rulesOf = (rows: RuleRow[]): FitRule[] => rows.map((c) => ({ brand: c.car_brands.slug, model: c.car_models?.slug ?? "", from: c.year_from ?? c.car_models?.year_from ?? null, to: c.year_to ?? c.car_models?.year_to ?? null, note: c.notes }));

/** A collection's products in the owner's order, with the cars each one is listed for. */
export async function getCollectionProducts(ids: string[]): Promise<{ card: ProductCard; cars: { key: string; name: string }[] }[]> {
  if (!ids.length) return [];
  const [cards, rows] = await Promise.all([getCardsById(ids), publicDb.from("products").select(`id, ${RULES}`).in("id", ids).then(must)]);
  return ids.flatMap((id) => {
    const card = cards.find((c) => c.id === id), row = rows.find((r) => r.id === id) as unknown as { product_compatibility: RuleRow[] } | undefined;
    return card ? [{ card, cars: (row?.product_compatibility ?? []).filter((c) => c.car_models).map((c) => ({ key: `${c.car_brands.slug}/${c.car_models!.slug}`, name: `${c.car_brands.name} ${c.car_models!.name}` })) }] : [];
  });
}

// ───────── Build Your Car (planner) ─────────
export type PlannerPart = PlanItem & { category: string; photo: string | null; photos: string[]; universal: boolean; rules: FitRule[]; out: boolean };
/** Every published product, with its real price, fitting estimate and compatibility list. */
export async function getPlannerParts(only?: string[]): Promise<PlannerPart[]> {
  const base = publicDb.from("products").select(`id, name, slug, category_id, stock_status, display_price, display_sale_price, price_is_from, fitting_price, road_use_status, road_use_evidence, product_media(is_cover, sort_order, role, media(*)), ${RULES}`).order("name").limit(1000);
  const [{ byId }, rows] = await Promise.all([getCategories(), (only ? base.in("id", only) : base).then(must)]);
  return rows.map((p) => {
    const category = byId.get(p.category_id ?? "")?.slug ?? "", media = p.product_media as CardRow["product_media"], price = p.display_sale_price ?? p.display_price;
    const photos = media.filter((m) => m.role === "photo" && m.media?.kind === "image").sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order).map((m) => m.media!);
    return {
      id: p.id, name: p.name, slug: p.slug, category, photo: thumbUrl(photos[0], 300), photos: photos.slice(0, 5).map((m) => thumbUrl(m, 960)!), universal: p.is_universal, rules: rulesOf(p.product_compatibility as unknown as RuleRow[]), out: p.stock_status === "out_of_stock",
      price: price === null ? null : Number(price), from: p.price_is_from, fitting: p.fitting_price === null ? null : Number(p.fitting_price), unverified: roadUse({ name: p.name, road_use_status: p.road_use_status, road_use_evidence: p.road_use_evidence }, category) === "not_verified",
    };
  });
}
