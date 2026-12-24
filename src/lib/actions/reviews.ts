"use server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { clientIp, hash, rateLimit, visitorHash } from "../request";
import { serviceDb } from "../supabase/service";
import type { ActionState } from "../types";
import { check, refreshSite, run, text, uuid } from "./helpers";

const reviewSchema = z.object({
  product_id: uuid,
  customer_name: z.string().trim().min(2, "Please enter your name.").max(80, "Your name is too long."),
  email: z.email("Please enter a valid email address.").max(254),
  rating: z.coerce.number({ error: "Please choose a star rating." }).int().min(1, "Please choose a star rating.").max(5),
  title: z.string().trim().min(2, "Please give your review a title.").max(120, "The title is too long."),
  body: z.string().trim().min(10, "Please write a little more about the product.").max(3000, "Your review is too long."),
  vehicle: text(120, "Car details"),
});
const THANKS = "Thank you! Your review has been received and will appear once our team has approved it.";

/** Public: anyone can submit a review. It stays private until an admin approves it. */
export async function submitReview(_: ActionState, form: FormData) {
  return run(async () => {
    // Bots fill in every field and submit instantly. Pretend it worked and store nothing.
    if (form.get("website") || Date.now() - Number(form.get("started") ?? 0) < 3000) return { message: THANKS };
    if (form.get("consent") !== "on") throw new ActionError("Please tick the consent box so we can store and publish your review.");
    const r = reviewSchema.parse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
    const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (photos.length > 3) throw new ActionError("You can add up to 3 photos.");
    if (photos.some((p) => p.size > 3 * 1024 * 1024)) throw new ActionError("One of your photos is too large.");

    if (!(await rateLimit(`review:${hash(await clientIp())}`, 5, 3600))) throw new ActionError("You have sent several reviews recently. Please try again later.");
    const db = serviceDb();
    const { data: product } = await db.from("products").select("id").eq("id", r.product_id).eq("status", "published").maybeSingle();
    if (!product) throw new ActionError("This product is no longer available for review.");
    const { count } = await db.from("reviews").select("id, review_private!inner(email)", { count: "exact", head: true })
      .eq("product_id", r.product_id).eq("review_private.email", r.email.toLowerCase());
    if (count) throw new ActionError("You have already reviewed this product. Thank you!");

    // Re-encoding proves each file is a photo and removes hidden data such as location.
    const files: { path: string; data: Buffer; width: number; height: number }[] = [];
    for (const p of photos) {
      try {
        const { data, info } = await sharp(Buffer.from(await p.arrayBuffer()), { limitInputPixels: 50_000_000 }).rotate()
          .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer({ resolveWithObject: true });
        files.push({ path: `reviews/${randomUUID()}.webp`, data, width: info.width, height: info.height });
      } catch { throw new ActionError("One of your files is not a photo we can read. Please use JPG or PNG."); }
    }
    const { product_id, customer_name, rating, title, body, vehicle } = r;
    const { data: saved } = check(await db.from("reviews").insert({ product_id, customer_name, rating, title, body, vehicle }).select("id").single());
    try {
      check(await db.from("review_private").insert({ review_id: saved!.id, email: r.email.toLowerCase(), visitor_hash: await visitorHash() }));
      for (const [i, f] of files.entries()) {
        check(await db.storage.from("review-photos").upload(f.path, f.data, { contentType: "image/webp" }));
        check(await db.from("review_photos").insert({ review_id: saved!.id, path: f.path, width: f.width, height: f.height, sort_order: i }));
      }
    } catch (e) {
      await db.from("reviews").delete().eq("id", saved!.id);
      await db.storage.from("review-photos").remove(files.map((f) => f.path));
      throw e;
    }
    return { message: THANKS };
  });
}

/** Copies photographs to the public library when a review is approved, and takes them away when it is not. */
async function syncPhotos(reviewId: string, isPublic: boolean) {
  const db = serviceDb();
  const { data } = check(await db.from("review_photos").select("path").eq("review_id", reviewId));
  const paths = (data ?? []).map((p) => p.path);
  if (!paths.length) return;
  await db.storage.from("media").remove(paths);
  if (isPublic) for (const p of paths) check(await db.storage.from("review-photos").copy(p, p, { destinationBucket: "media" }));
}

export async function moderateReview(id: string, status: "approved" | "rejected" | "hidden" | "pending") {
  return run(async () => {
    const { db } = await authorise("reviews");
    const s = z.enum(["approved", "rejected", "hidden", "pending"]).parse(status);
    if (s === "approved") await syncPhotos(uuid.parse(id), true);
    check(await db.from("reviews").update({ status: s }).eq("id", uuid.parse(id)).select("id").single());
    if (s !== "approved") await syncPhotos(id, false);
    refreshSite();
    return { message: { approved: "Review approved. It is now on the website.", rejected: "Review rejected.", hidden: "Review hidden from the website.", pending: "Moved back to pending." }[s] };
  });
}

export async function respondToReview(id: string, response: string) {
  return run(async () => {
    const { db } = await authorise("reviews");
    const admin_response = text(2000, "Your reply").parse(response);
    check(await db.from("reviews").update({ admin_response, responded_at: admin_response ? new Date().toISOString() : null }).eq("id", uuid.parse(id)));
    refreshSite();
    return { message: admin_response ? "Reply saved." : "Reply removed." };
  });
}

export async function setVerifiedPurchase(id: string, value: boolean) {
  return run(async () => {
    const { admin, db } = await authorise("reviews");
    check(await db.from("reviews").update({ is_verified_purchase: value === true, verified_by: value ? admin.id : null, verified_at: value ? new Date().toISOString() : null }).eq("id", uuid.parse(id)));
    refreshSite();
    return { message: value ? "Marked as a verified purchase." : "Verified label removed." };
  });
}

export async function deleteReview(id: string) {
  return run(async () => {
    const { db } = await authorise("reviews");
    const { data: photos } = check(await db.from("review_photos").select("path").eq("review_id", uuid.parse(id)));
    check(await db.from("reviews").delete().eq("id", id).select("id").single());
    const paths = (photos ?? []).map((p) => p.path);
    if (paths.length) {
      const storage = serviceDb().storage;
      await storage.from("media").remove(paths);
      await storage.from("review-photos").remove(paths);
    }
    refreshSite();
    return { message: "Review deleted permanently." };
  });
}
