import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { z } from "zod";
import { editPhoto, UnusablePhoto } from "@/lib/ai-image";
import { cutOut } from "@/lib/cut-out";
import { getCategories, loadProduct } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { imageUrl } from "@/lib/media";
import { rateLimit, visitorHash } from "@/lib/request";
import { publicDb } from "@/lib/supabase/public";
import { serviceDb } from "@/lib/supabase/service";
import { isHiddenPart, partOf, samplePhoto, shotsFor } from "@/lib/try-on";

export const maxDuration = 150;
const DAY = 86_400;
/** Counted per device, because many phones in India share one internet address. */
const PER_VISITOR = 8;
/** Pictures per day for the whole website. This is what keeps the bill small. */
const PER_DAY = Number(process.env.TRY_ON_DAILY_LIMIT) || 40;
const MAX_BYTES = 4 * 1024 * 1024;

const form = z.object({ product: z.uuid(), shot: z.enum(["front", "back", "left", "right", "inside"]), step: z.enum(["fit", "road"]) });
const fail = (status: number, message: string) => Response.json({ message }, { status });
const picture = (body: Buffer) => new Response(new Uint8Array(body), { headers: { "Content-Type": "image/webp", "Cache-Control": "no-store" } });
/** Proves it is a photo, removes hidden data such as the GPS position, and keeps the size small. */
const clean = (raw: Buffer) => sharp(raw, { limitInputPixels: 40_000_000 }).rotate().flatten({ background: "#ffffff" }).resize({ width: 1536, height: 1536, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();

/** Makes one preview: step "fit" puts the product on the car, step "road" cuts the car out for the driving scene. Customer photos are never stored. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return fail(403, "This request did not come from our website.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES + 10_000) return fail(413, "This photo is too large.");
  try {
    const data = await request.formData().catch(() => null);
    const input = form.safeParse(Object.fromEntries(["product", "shot", "step"].map((k) => [k, data?.get(k)])));
    if (!input.success) return fail(400, "Choose a product first.");
    const { shot, step } = input.data, file = data!.get("photo");
    const product = await loadProduct(publicDb, "id", input.data.product);
    const category = (await getCategories()).byId.get(product?.category_id ?? "");
    const part = category && partOf(category.slug);
    if (!product || !part || !shotsFor(category.slug, product.name).includes(shot) || (step === "road" && part.key !== "exhaust")) return fail(400, "This product cannot be shown on this side of the car.");
    const photos = product.product_media.filter((m) => m.role === "photo" && m.media.kind === "image").slice(0, 2).map((m) => m.media);

    // Pictures of our own sample car are the same for everybody, so each is made once and kept.
    const sample = samplePhoto(part, shot), store = serviceDb().storage.from("media");
    const kept = (s: string) => `try-on/${createHash("sha256").update([s, shot, product.id, photos.map((m) => m.path).join()].join("|")).digest("hex").slice(0, 32)}.webp`;
    const load = async (s: string) => { const { data: blob } = await store.download(kept(s)); return blob && Buffer.from(await blob.arrayBuffer()); };
    const own = file instanceof File && file.size > 0;
    let car: Buffer;
    if (own) {
      if (file.size > MAX_BYTES) return fail(413, "This photo is too large.");
      try { car = await clean(Buffer.from(await file.arrayBuffer())); } catch { return fail(400, "This photo could not be opened. Please use a JPG or PNG."); }
    } else {
      if (!sample) return fail(400, "Add a photo of your car for this part.");
      const ready = await load(step);
      if (ready) return picture(ready);
      const fitted = step === "road" && !isHiddenPart(category.slug) ? await load("fit") : null;
      car = await clean(fitted ?? await readFile(path.join(process.cwd(), "public/try-on", `${sample}-1536.webp`)));
    }

    if (!(await rateLimit(`try-on:${await visitorHash()}`, PER_VISITOR, DAY))) return fail(429, "You have used all your previews for today. Please come back tomorrow, or send us your photo on WhatsApp.");
    if (!(await rateLimit("try-on:everyone", PER_DAY, DAY))) return fail(429, "All previews for today are used. Please come back tomorrow, or send us your photo on WhatsApp.");

    let result: Buffer | null;
    if (step === "road") {
      result = await cutOut(await editPhoto(request, `Cut the car out of this photo. Show the complete car from exactly the same angle, unchanged in shape, colour, number plate, lights and exhaust, on a completely flat, pure green background (#00FF00). No road, no shadow, no reflection, no text, no people, nothing else. If there is no car in the photo, do not make a picture and answer only: NO CAR.`, [car]));
      if (!result) throw new Error("The road picture had no plain background.");
    } else {
      const goods = await Promise.all(photos.map(async (m) => {
        const url = imageUrl(m, 960), res = await fetch(url.startsWith("/") ? SITE_URL + url : url);
        if (!res.ok) throw new Error(`Product photo answered ${res.status}`);
        return clean(Buffer.from(await res.arrayBuffer()));
      }));
      const what = shot === "inside" ? "the inside of a car" : `a car seen from ${shot === "left" || shot === "right" ? "the side" : `the ${shot}`}`;
      const made = await editPhoto(request, `The first picture is a photo of ${what}. The other pictures show a car accessory: "${product.name}" (${category.name}).
Edit the first picture so that this accessory is fitted ${part.place}.
Copy the shape, colour, material and finish of the accessory from its own pictures. Ignore everything else in those pictures: other cars, hands, packaging, text and watermarks.
Keep everything else in the first picture exactly as it is: the same car model, paint colour, wheels, number plate, background, light, camera angle and framing. Fit the accessory at a realistic size, with the right perspective, shadows and reflections, as in a real photo. Do not add text or logos.
If the first picture does not show ${what}, do not make a picture and answer only: WRONG PHOTO.`, [car, ...goods]);
      result = await sharp(made).resize({ width: 1536, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
    }
    if (!own) { const { error } = await store.upload(kept(step), result, { contentType: "image/webp", cacheControl: "31536000", upsert: true }); if (error) console.error("sample preview not kept", error.message); }
    return picture(result);
  } catch (e) {
    if (e instanceof UnusablePhoto) return fail(422, "We could not make a preview from this photo. Try a clear daylight photo that shows the whole area.");
    console.error("try-on failed", e instanceof Error ? e.message : e);
    return fail(503, "Previews are not available right now. Please try again later, or send us your photo on WhatsApp.");
  }
}
