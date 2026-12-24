"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { check, refreshSite, run, slug, text, uuid } from "./helpers";

const year = z.union([z.literal(""), z.coerce.number().int().min(1950, "Years must be between 1950 and 2100.").max(2100, "Years must be between 1950 and 2100.")]);
const productSchema = z.object({
  id: z.union([z.literal(""), uuid]),
  name: z.string().trim().min(1, "Enter a product name.").max(160, "The product name is too long."),
  sku: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9._-]{1,39}$/, "The SKU can only contain letters, numbers, dots and dashes."),
  slug,
  category_id: z.union([z.literal(""), uuid]),
  short_description: text(300, "Short description"), description: text(20000, "Detailed description"),
  material: text(200, "Material"), colour: text(200, "Colour"), finish: text(200, "Finish"), dimensions: text(500, "Dimensions"),
  package_contents: text(3000, "Package contents"), installation_info: text(5000, "Installation"), road_use_note: text(2000, "Road-use information"),
  warranty_info: text(2000, "Warranty"), shipping_info: text(2000, "Shipping"),
  stock_status: z.enum(["in_stock", "limited_stock", "out_of_stock"]), status: z.enum(["draft", "published", "archived"]),
  is_universal: z.boolean(), cod_available: z.boolean(), is_featured: z.boolean(), is_new_arrival: z.boolean(), show_price: z.boolean(),
  price: z.union([z.literal(""), z.coerce.number({ error: "Enter the price as a number." }).min(0).max(99999999)]),
  seo_title: text(120, "SEO title"), seo_description: text(320, "SEO description"),
  specifications: z.array(z.object({ label: z.string().trim().min(1, "Every specification needs a name.").max(80), value: z.string().trim().min(1, "Every specification needs a value.").max(500) })).max(60),
  compatibility: z.array(z.object({ brand_id: uuid, model_id: z.union([z.literal(""), uuid]), year_from: year, year_to: year, notes: text(200, "Compatibility note") })
    .refine((c) => c.year_from === "" || c.year_to === "" || c.year_to >= c.year_from, "The last year must be after the first year.")).max(200),
  media: z.array(z.object({ media_id: uuid, role: z.enum(["photo", "demo_video", "installation_video", "exhaust_sound"]), is_cover: z.boolean() })).max(60),
});
export type ProductInput = z.input<typeof productSchema>;

export async function saveProduct(input: ProductInput) {
  return run(async () => {
    const { db } = await authorise("products");
    const p = productSchema.parse(input);
    if (p.status === "published") {
      if (!p.category_id) throw new ActionError("Choose a category before publishing.");
      if (!p.short_description) throw new ActionError("Add a short description before publishing.");
    }
    if (p.show_price && p.price === "") throw new ActionError("Enter a price, or switch off “Show price on website”.");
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

export async function setProductFlag(id: string, name: "is_featured" | "is_new_arrival", value: boolean) {
  return run(async () => {
    const { db } = await authorise("products");
    const change = z.enum(["is_featured", "is_new_arrival"]).parse(name) === "is_featured" ? { is_featured: value === true } : { is_new_arrival: value === true };
    check(await db.from("products").update(change).eq("id", uuid.parse(id)));
    refreshSite();
    return { message: value ? "Added." : "Removed." };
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
