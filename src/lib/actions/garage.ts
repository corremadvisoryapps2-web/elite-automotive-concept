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
      id, title: z.string().trim().min(1, "Give this build a name.").max(120), car: z.string().trim().min(1, "Enter the car, for example Volkswagen Polo 2019.").max(120),
      details: text(5000, "Details"), owner_name: text(80, "Owner's name"), testimonial: text(1000, "Customer's words"),
      before_media_id: id, after_media_id: z.uuid("Choose the photo of the finished car."), video_id: id, product_ids: z.string(),
    }).parse(Object.fromEntries(form));
    const has_consent = flag(form, "has_consent"), is_published = flag(form, "is_published");
    if (is_published && !has_consent) throw new ActionError("Ask the owner first. Tick “The owner agreed” before you show this car on the website.");
    const row = { title: v.title, car: v.car, details: v.details, owner_name: v.owner_name, testimonial: v.testimonial, before_media_id: v.before_media_id || null, after_media_id: v.after_media_id, video_id: v.video_id || null, product_ids: z.array(uuid).max(40).parse(JSON.parse(v.product_ids)), has_consent, is_published, updated_at: new Date().toISOString() };
    if (v.id) check(await db.from("builds").update(row).eq("id", v.id).select("id").single());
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
