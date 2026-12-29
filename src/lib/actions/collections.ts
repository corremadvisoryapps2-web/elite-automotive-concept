"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { slugify } from "../format";
import type { ActionState } from "../types";
import { check, flag, refreshSite, run, text, uuid } from "./helpers";

const id = z.union([z.literal(""), uuid]);
export async function saveCollection(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("content");
    const v = z.object({
      id, name: z.string().trim().min(1, "Give the collection a name.").max(80), tagline: text(120, "Short line"), story: text(3000, "Story"), note: text(500, "Note"), media_id: id, product_ids: z.string(),
      look: z.enum(["carbon", "performance", "black", "interior", "european", "garage"]), sort_order: z.coerce.number().int().min(0).max(999).catch(0),
    }).parse(Object.fromEntries(form));
    const product_ids = z.array(uuid).max(60).parse(JSON.parse(v.product_ids)), is_published = flag(form, "is_published");
    if (is_published && !product_ids.length) throw new ActionError("Choose at least one product before you show this collection.");
    const row = { name: v.name, tagline: v.tagline, story: v.story, note: v.note, look: v.look, sort_order: v.sort_order, media_id: v.media_id || null, product_ids, is_published, updated_at: new Date().toISOString() };
    if (v.id) check(await db.from("collections").update(row).eq("id", v.id).select("id").single());
    else check(await db.from("collections").insert({ ...row, slug: slugify(v.name).replace(/^the-/, "").replace(/-collection$/, "") || `collection-${crypto.randomUUID().slice(0, 4)}` }));
    refreshSite();
    return { message: is_published ? "Collection saved. The website is updated." : "Collection saved. Customers cannot see it yet." };
  });
}
export async function deleteCollection(cid: string) {
  return run(async () => {
    const { db } = await authorise("content");
    check(await db.from("collections").delete().eq("id", uuid.parse(cid)));
    refreshSite();
    return { message: "Collection deleted. Its products are not affected." };
  });
}
