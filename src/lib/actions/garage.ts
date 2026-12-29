"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { slugify } from "../format";
import type { ActionState } from "../types";
import { check, flag, refreshSite, run, text, uuid } from "./helpers";

const id = z.union([z.literal(""), uuid]);
export async function saveBuild(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("content");
    const v = z.object({
      id, title: z.string().trim().min(1, "Give this build a name.").max(120), brand: z.string().trim().min(1, "Enter the car brand.").max(60), model: z.string().trim().min(1, "Enter the car model.").max(60), variant: text(60, "Variant"),
      year: z.union([z.literal(""), z.coerce.number({ error: "Enter the year as 4 digits." }).int().min(1950, "Enter the year as 4 digits.").max(2100, "Enter the year as 4 digits.")]),
      cost: text(120, "Cost"), details: text(5000, "Details"), installation: text(5000, "Fitting"), owner_name: text(80, "Owner's name"), testimonial: text(1000, "Customer's words"),
      before_media_id: id, after_media_id: id, video_id: id, install_video_id: id, product_ids: z.string(),
    }).parse(Object.fromEntries(form));
    const has_consent = flag(form, "has_consent"), is_published = flag(form, "is_published");
    if (is_published && !has_consent) throw new ActionError("Ask the owner first. Tick “The owner agreed” before you show this car on the website.");
    if (is_published && !v.after_media_id) throw new ActionError("Add the photo of the finished car before you show it on the website.");
    const { year, before_media_id, after_media_id, video_id, install_video_id, product_ids, id: buildId, ...words } = v;
    const row = { ...words, year: year || null, car: [v.brand, v.model, v.variant, year].filter(Boolean).join(" ").slice(0, 120), before_media_id: before_media_id || null, after_media_id: after_media_id || null, video_id: video_id || null, install_video_id: install_video_id || null, product_ids: z.array(uuid).max(40).parse(JSON.parse(product_ids)), has_consent, is_published, updated_at: new Date().toISOString() };
    if (buildId) check(await db.from("builds").update(row).eq("id", buildId).select("id").single());
    else check(await db.from("builds").insert({ ...row, slug: `${slugify(v.title) || "build"}-${crypto.randomUUID().slice(0, 4)}` }));
    refreshSite();
    return { message: is_published ? "Saved. This car is in The Elite Garage." : "Saved. Customers cannot see this car yet." };
  });
}
export async function deleteBuild(bid: string) {
  return run(async () => {
    const { db } = await authorise("content");
    check(await db.from("builds").delete().eq("id", uuid.parse(bid)));
    refreshSite();
    return { message: "Build deleted. Its photos are still in the media library." };
  });
}
