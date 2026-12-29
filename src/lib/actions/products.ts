"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { check, refreshSite, run, slug, text, uuid } from "./helpers";

const year = z.union([z.literal(""), z.coerce.number().int().min(1950, "Years must be between 1950 and 2100.").max(2100, "Years must be between 1950 and 2100.")]);
const amount = z.union([z.literal(""), z.coerce.number({ error: "Enter the price as a number." }).min(1, "The price must be at least ₹1.").max(99999999, "The price is too high.")]);
const checkPrice = (p: { price: number | ""; sale_price: number | ""; show_price: boolean }) => {
  if (p.sale_price !== "" && p.price === "") throw new ActionError("Enter the actual price as well as the discounted price.");
  if (p.sale_price !== "" && p.price !== "" && p.sale_price >= p.price) throw new ActionError("The discounted price must be lower than the actual price.");
  if (p.show_price && p.price === "") throw new ActionError("Enter a price, or switch off “Show price on website”.");
};
const productSchema = z.object({
  id: z.union([z.literal(""), uuid]),
  name: z.string().trim().min(1, "Enter a product name.").max(160, "The product name is too long."),
  sku: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9._-]{1,39}$/, "The SKU can only contain letters, numbers, dots and dashes."),
  slug,
  category_id: z.union([z.literal(""), uuid]),
  short_description: text(300, "Short description"), description: text(20000, "Detailed description"),
  material: text(200, "Material"), colour: text(200, "Colour"), finish: text(200, "Finish"), dimensions: text(500, "Dimensions"),
  package_contents: text(3000, "Package contents"), installation_info: text(5000, "Installation"), road_use_note: text(2000, "Road-use information"),
  road_use_status: z.enum(["", "approved", "track_only", "not_verified"]), road_use_evidence: text(1000, "Road-use proof"), intended_use: text(500, "Intended use"), noise_emission_info: text(1000, "Noise and emissions"),
  certifications: text(1000, "Certifications"), authenticity_info: text(1000, "Authenticity"), country_of_origin: text(100, "Country of origin"),
  warranty_info: text(2000, "Warranty"), shipping_info: text(2000, "Shipping"),
  stock_status: z.enum(["in_stock", "limited_stock", "out_of_stock"]), status: z.enum(["draft", "published", "archived"]),
  is_universal: z.boolean(), cod_available: z.boolean(), is_featured: z.boolean(), is_new_arrival: z.boolean(), show_price: z.boolean(), price_is_from: z.boolean(),
  price: amount, sale_price: amount, fitting_price: amount, installation_cost: text(120, "Fitting note"),
  seo_title: text(120, "SEO title"), seo_description: text(320, "SEO description"),
  specifications: z.array(z.object({ label: z.string().trim().min(1, "Every specification needs a name.").max(80), value: z.string().trim().min(1, "Every specification needs a value.").max(500) })).max(60),
  compatibility: z.array(z.object({ brand_id: z.uuid("Choose a brand for every compatible car, or remove the empty row."), model_id: z.union([z.literal(""), uuid]), year_from: year, year_to: year, notes: text(200, "Compatibility note") })
    .refine((c) => c.year_from === "" || c.year_to === "" || c.year_to >= c.year_from, "The last year must be after the first year.")).max(200),
  media: z.array(z.object({ media_id: uuid, role: z.enum(["photo", "demo_video", "installation_video", "exhaust_sound"]), is_cover: z.boolean() })).max(60),
});
export type ProductInput = z.input<typeof productSchema>;

export async function saveProduct(input: ProductInput) {
  return run(async () => {
    const { db } = await authorise("products");
    const p = productSchema.parse(input);
    if (p.road_use_status === "approved" && p.road_use_evidence.length < 10) throw new ActionError("To use “Road-Use Approved”, write which document proves it: the authority, the document number and the date.");
    if (p.status === "published") {
      if (!p.category_id) throw new ActionError("Choose a category before publishing.");
      if (!p.short_description) throw new ActionError("Add a short description before publishing.");
    }
    checkPrice(p);
    const { data } = check(await db.rpc("save_product", { p }));
    refreshSite();
    const message = { draft: "Draft saved. It is not visible to customers.", published: "Saved. The product is live on your website.", archived: "Saved. The product is archived and hidden from customers." }[p.status];
    return { message, data: { id: data as string } };
  });
}

export async function setStock(id: string, status: "in_stock" | "limited_stock" | "out_of_stock") {
  return run(async () => {
    const { db } = await authorise("stock", "products");
    check(await db.rpc("set_stock_status", { p_product: uuid.parse(id), p_status: z.enum(["in_stock", "limited_stock", "out_of_stock"]).parse(status) }));
    refreshSite();
    return { message: "Stock updated on the website." };
  });
}

export async function setProductStatus(id: string, status: "draft" | "published" | "archived") {
  return run(async () => {
    const { db } = await authorise("products");
    const { data: p } = check(await db.from("products").select("category_id, short_description").eq("id", uuid.parse(id)).single());
    if (status === "published" && (!p?.category_id || !p.short_description.trim())) throw new ActionError("Add a category and a short description before publishing.");
    check(await db.from("products").update({ status: z.enum(["draft", "published", "archived"]).parse(status) }).eq("id", id));
    refreshSite();
    return { message: { draft: "Product unpublished.", published: "Product published.", archived: "Product archived." }[status] };
  });
}

export async function setProductFlag(id: string, name: "is_featured" | "is_new_arrival" | "is_universal", value: boolean) {
  return run(async () => {
    const { db } = await authorise("products");
    const on = value === true, change = { is_featured: { is_featured: on }, is_new_arrival: { is_new_arrival: on }, is_universal: { is_universal: on } }[z.enum(["is_featured", "is_new_arrival", "is_universal"]).parse(name)];
    check(await db.from("products").update(change).eq("id", uuid.parse(id)));
    refreshSite();
    if (name === "is_universal") return { message: on ? "Universal fit is on. This product now appears for every car." : "Universal fit is off." };
    return { message: on ? "Added." : "Removed." };
  });
}

export type PriceInput = { price: string | number; sale_price: string | number; show_price: boolean };
/** Changes only the price, from the product list. */
export async function setPrice(id: string, input: PriceInput) {
  return run(async () => {
    const { db } = await authorise("products");
    const p = z.object({ price: amount, sale_price: amount, show_price: z.boolean() }).parse(input);
    checkPrice(p);
    const { data } = check(await db.from("products").update({ price: p.price === "" ? null : p.price, sale_price: p.sale_price === "" ? null : p.sale_price, show_price: p.show_price }).eq("id", uuid.parse(id)).select("id"));
    if (!data?.length) throw new ActionError("This product no longer exists.");
    refreshSite();
    return { message: p.price === "" ? "Price removed. Customers see “Contact Us for Pricing”." : p.show_price ? "Price saved. It is live on your website." : "Price saved. It is hidden from customers." };
  });
}

const priceRow = z.object({ id: uuid, price: amount, sale_price: amount, show_price: z.boolean(), price_is_from: z.boolean(), installation_cost: text(120, "Fitting note"), fitting_price: amount });
/** Saves many prices at once. Every row is checked first, so a mistake in one row changes nothing. */
export async function setPrices(input: z.input<typeof priceRow>[]) {
  return run(async () => {
    const { db } = await authorise("products");
    const rows = z.array(priceRow).min(1).max(1000).parse(input);
    const { data } = check(await db.from("products").select("id, name").in("id", rows.map((r) => r.id)));
    const names = new Map((data ?? []).map((x) => [x.id, x.name]));
    for (const r of rows) {
      const name = names.get(r.id);
      if (!name) throw new ActionError("One of these products no longer exists. Reload the page.");
      try { checkPrice(r); } catch (e) { throw e instanceof ActionError ? new ActionError(`${name}: ${e.message}`) : e; }
    }
    for (const { id, price, sale_price, fitting_price, ...r } of rows) check(await db.from("products").update({ ...r, fitting_price: fitting_price === "" ? null : fitting_price, price: price === "" ? null : price, sale_price: sale_price === "" ? null : sale_price }).eq("id", id).select("id").single());
    refreshSite();
    return { message: `${rows.length} ${rows.length === 1 ? "product" : "products"} saved. The website is updated.` };
  });
}

export async function reorderFeatured(ids: string[]) {
  return run(async () => {
    const { db } = await authorise("products");
    for (const [i, id] of z.array(uuid).max(100).parse(ids).entries()) check(await db.from("products").update({ featured_order: i }).eq("id", id));
    refreshSite();
    return { message: "Order saved." };
  });
}

export async function deleteProduct(id: string) {
  return run(async () => {
    const { db } = await authorise("products");
    const { data } = check(await db.from("products").delete().eq("id", uuid.parse(id)).select("name"));
    if (!data?.length) throw new ActionError("This product no longer exists.");
    refreshSite();
    return { message: `“${data[0].name}” was deleted. Its photos are still in the media library.` };
  });
}
