"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { slugify } from "../format";
import type { ActionState } from "../types";
import { check, flag, refreshSite, run, slug, text, uuid } from "./helpers";

const id = z.union([z.literal(""), uuid]);
const orNull = (v: string) => v || null;

// ───────── Categories ─────────
export async function saveCategory(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("categories");
    const v = z.object({
      id, parent_id: id, media_id: id, name: z.string().trim().min(1, "Enter a category name.").max(80),
      slug: z.union([z.literal(""), slug]), description: text(2000, "Description"), cta_label: text(60, "Button text"),
      seo_title: text(120, "SEO title"), seo_description: text(320, "SEO description"),
    }).parse(Object.fromEntries(form));
    const row = { ...v, id: undefined, slug: v.slug || slugify(v.name), parent_id: orNull(v.parent_id), media_id: orNull(v.media_id), is_published: flag(form, "is_published") };
    if (!row.slug) throw new ActionError("Enter a web address for this category.");
    if (v.id) check(await db.from("categories").update(row).eq("id", v.id));
    else {
      const { count } = await db.from("categories").select("id", { count: "exact", head: true });
      check(await db.from("categories").insert({ ...row, sort_order: (count ?? 0) + 1 }));
    }
    refreshSite();
    return { message: "Category saved." };
  });
}
export async function deleteCategory(cid: string) {
  return run(async () => {
    const { db } = await authorise("categories");
    check(await db.from("categories").delete().eq("id", uuid.parse(cid)));
    refreshSite();
    return { message: "Category deleted." };
  });
}
export async function toggleCategory(cid: string, published: boolean) {
  return run(async () => {
    const { db } = await authorise("categories");
    check(await db.from("categories").update({ is_published: published === true }).eq("id", uuid.parse(cid)));
    refreshSite();
    return { message: published ? "Category is visible." : "Category and its products are hidden." };
  });
}

/** Saves a new order for any of the sortable lists. */
export async function reorder(table: "categories" | "gallery_items" | "gallery_categories" | "faqs", ids: string[]) {
  return run(async () => {
    const t = z.enum(["categories", "gallery_items", "gallery_categories", "faqs"]).parse(table);
    const { db } = await authorise(t === "categories" ? "categories" : t === "faqs" ? "content" : "gallery");
    for (const [i, x] of z.array(uuid).max(500).parse(ids).entries()) check(await db.from(t).update({ sort_order: i + 1 }).eq("id", x));
    refreshSite();
    return { message: "Order saved." };
  });
}

// ───────── Vehicles ─────────
export async function saveBrand(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("vehicles");
    const v = z.object({ id, name: z.string().trim().min(1, "Enter a brand name.").max(60) }).parse(Object.fromEntries(form));
    const s = slugify(v.name);
    if (!s) throw new ActionError("Use letters or numbers in the brand name.");
    check(v.id ? await db.from("car_brands").update({ name: v.name, slug: s }).eq("id", v.id) : await db.from("car_brands").insert({ name: v.name, slug: s }));
    refreshSite();
    return { message: "Brand saved." };
  });
}
export async function saveModel(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("vehicles");
    const year = z.union([z.literal(""), z.coerce.number().int().min(1950, "Years must be between 1950 and 2100.").max(2100, "Years must be between 1950 and 2100.")]);
    const v = z.object({ id, brand_id: uuid, name: z.string().trim().min(1, "Enter a model name.").max(80), year_from: year, year_to: year }).parse(Object.fromEntries(form));
    if (v.year_from !== "" && v.year_to !== "" && v.year_to < v.year_from) throw new ActionError("The last year must be after the first year.");
    const row = { brand_id: v.brand_id, name: v.name, slug: slugify(v.name), year_from: v.year_from === "" ? null : v.year_from, year_to: v.year_to === "" ? null : v.year_to };
    if (!row.slug) throw new ActionError("Use letters or numbers in the model name.");
    check(v.id ? await db.from("car_models").update(row).eq("id", v.id) : await db.from("car_models").insert(row));
    refreshSite();
    return { message: "Model saved." };
  });
}
export async function deleteVehicle(kind: "brand" | "model", vid: string) {
  return run(async () => {
    const { db } = await authorise("vehicles");
    check(await db.from(kind === "brand" ? "car_brands" : "car_models").delete().eq("id", uuid.parse(vid)));
    refreshSite();
    return { message: "Removed." };
  });
}

// ───────── Gallery ─────────
export async function saveGalleryItem(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("gallery");
    const v = z.object({ id, category_id: id, media_id: z.uuid("Choose a photo or video."), before_media_id: id, title: text(160, "Title"), description: text(1000, "Description") }).parse(Object.fromEntries(form));
    const row = { category_id: orNull(v.category_id), media_id: v.media_id, before_media_id: orNull(v.before_media_id), title: v.title, description: v.description, is_published: flag(form, "is_published") };
    check(v.id ? await db.from("gallery_items").update(row).eq("id", v.id) : await db.from("gallery_items").insert(row));
    refreshSite();
    return { message: "Gallery item saved." };
  });
}
export async function toggleGalleryItem(gid: string, published: boolean) {
  return run(async () => {
    const { db } = await authorise("gallery");
    check(await db.from("gallery_items").update({ is_published: published === true }).eq("id", uuid.parse(gid)));
    refreshSite();
    return { message: published ? "Published." : "Unpublished." };
  });
}
export async function deleteGalleryItem(gid: string) {
  return run(async () => {
    const { db } = await authorise("gallery");
    check(await db.from("gallery_items").delete().eq("id", uuid.parse(gid)));
    refreshSite();
    return { message: "Removed from the gallery. The file is still in the media library." };
  });
}
export async function saveGalleryCategory(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("gallery");
    const v = z.object({ id, name: z.string().trim().min(1, "Enter a name.").max(80) }).parse(Object.fromEntries(form));
    const s = slugify(v.name);
    if (!s) throw new ActionError("Use letters or numbers in the name.");
    check(v.id ? await db.from("gallery_categories").update({ name: v.name, slug: s }).eq("id", v.id) : await db.from("gallery_categories").insert({ name: v.name, slug: s, sort_order: 99 }));
    refreshSite();
    return { message: "Gallery category saved." };
  });
}
export async function deleteGalleryCategory(gid: string) {
  return run(async () => {
    const { db } = await authorise("gallery");
    check(await db.from("gallery_categories").delete().eq("id", uuid.parse(gid)));
    refreshSite();
    return { message: "Gallery category deleted. Its items are kept." };
  });
}
