import { createHash } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { makePicture, studioMode } from "@/lib/ai-image";
import { anglesFor, carPrompt, COLOURS, fitPrompt, placeFor, viewsFor, type Angle } from "@/lib/car-studio";
import { getCategories, getVehicleOptions, loadProduct } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { fileUrl, imageUrl } from "@/lib/media";
import { fromOurSite, rateLimit } from "@/lib/request";
import { previewCustomer } from "@/lib/preview";
import { publicDb } from "@/lib/supabase/public";
import { DAY, EVERYONE, studioLimits } from "@/lib/studio-limit";
import { serviceDb } from "@/lib/supabase/service";

export const maxDuration = 200;

const input = z.object({ unlock: z.uuid(), angle: z.enum(["front", "side", "rear", "inside"]), before: z.boolean().default(false) });
const fail = (status: number, message: string) => Response.json({ message }, { status });
class Limit extends Error {}

const jpeg = (raw: Buffer) => sharp(raw).flatten({ background: "#ffffff" }).resize({ width: 1536, height: 1536, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();

const site = async (url: string) => {
  const res = await fetch(url.startsWith("/") ? SITE_URL + url : url);
  if (!res.ok) throw new Error(`Picture answered ${res.status}`);
  return jpeg(Buffer.from(await res.arrayBuffer()));
};

/** One picture of a car, with or without the product. Only for a customer who unlocked this product on this car. Every picture is made once and then kept. */
export async function POST(request: Request) {
  if (!fromOurSite(request)) return fail(403, "This request did not come from our website.");
  if (!studioMode()) return fail(503, "Car pictures are not available right now.");
  const read = input.safeParse(await request.json().catch(() => null));
  if (!read.success) return fail(400, "Choose your car and product first.");
  const customer = await previewCustomer();
  if (!customer) return fail(401, "Please sign in with your access code first.");
  const { angle, before } = read.data;
  try {
    const { data: u } = await serviceDb().from("preview_unlocks").select("*").eq("id", read.data.unlock).eq("customer_id", customer.id).maybeSingle();
    if (!u) return fail(403, "Please unlock this product first.");
    const brand = (await getVehicleOptions()).find((v) => v.slug === u.brand), model = brand?.models.find((m) => m.slug === u.model), colour = COLOURS.find((c) => c.key === u.colour), year = u.year || undefined;
    if (!brand || !model || !colour) return fail(400, "This car is no longer in our list. Please talk to our team.");
    const [{ byId }, product] = await Promise.all([getCategories(), u.product_id ? loadProduct(publicDb, "id", u.product_id) : null]), kind = byId.get(product?.category_id ?? "");
    if (!product || !kind) return fail(400, "This product is no longer on our website. Please talk to our team.");
    if (!viewsFor(kind.slug, product.name).includes(angle)) return fail(400, "This product cannot be shown in this view.");
    const car = { name: `${brand.name} ${model.name}`, model: model.name, year }, store = serviceDb().storage.from("media");
    const hash = (...of: string[]) => createHash("sha256").update(of.join("|")).digest("hex").slice(0, 24);
    // One folder for each car, so that a new colour can start from a picture of the same car that exists already.
    const folder = `cars/${hash("3", brand.slug, model.slug, String(year ?? ""))}`;

    const kept = async (name: string) => { const { data } = await store.download(`${folder}/${name}.webp`); return data && Buffer.from(await data.arrayBuffer()); };
    /** The kept picture, or a new one. */
    const keep = async (name: string, make: () => Promise<Buffer>) => {
      const path = `${folder}/${name}.webp`, old = await kept(name);
      if (old) return { path, picture: old };
      // Pictures that exist already are free and do not count.
      const limit = await studioLimits();
      if (!limit.daily) throw new Limit("New pictures are switched off right now. Your product stays unlocked. Please talk to our team.");
      if (!(await rateLimit(EVERYONE, limit.daily, DAY))) throw new Limit("All new pictures for today are used. Your product stays unlocked. Please come back tomorrow, or talk to our team.");
      const picture = await sharp(await make()).resize({ width: 1536, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
      const { error } = await store.upload(path, picture, { contentType: "image/webp", cacheControl: "31536000", upsert: true });
      if (error) throw new Error(`The picture was not kept: ${error.message}`);
      return { path, picture };
    };
    const plain = async (a: Angle): Promise<{ path: string; picture: Buffer }> => {
      // The cabin looks the same for every paint colour.
      if (a === "inside") return keep(a, () => makePicture(carPrompt(car, colour.name, a, "camera"), []));
      return keep(`${a}-${colour.key}`, async () => {
        const { data: files } = await store.list(folder, { limit: 1000 }), other = files?.find((f) => COLOURS.some((c) => f.name === `${a}-${c.key}.webp`));
        const same = other && (await kept(other.name.replace(/\.webp$/, "")));
        if (same) return makePicture(carPrompt(car, colour.name, a, "colour"), [await jpeg(same)]);
        const camera = await site(`/machine/${a}-1120.webp`);
        // The side and rear are made from the front, so it stays the same car.
        return a === "front" ? makePicture(carPrompt(car, colour.name, a, "camera"), [camera]) : makePicture(carPrompt(car, colour.name, a, "front"), [await jpeg((await plain("front")).picture), camera]);
      });
    };

    const seen = anglesFor(kind.slug, product.name).includes(angle);
    if (before || !seen) return Response.json({ url: fileUrl((await plain(angle)).path), fitted: false });

    const photo = product.product_media.find((m) => m.role === "photo" && m.media.kind === "image")?.media;
    if (!photo) return fail(400, "This product has no photo right now. Please talk to our team.");
    const fitted = await keep(`${angle}${angle === "inside" ? "" : `-${colour.key}`}-${hash(`${product.id}:${photo.path}`)}`, async () =>
      makePicture(fitPrompt(car.name, angle, { name: product.name, category: kind.name, place: placeFor(kind.slug, product.name) }), [await jpeg((await plain(angle)).picture), await site(imageUrl(photo, 960))]));
    return Response.json({ url: fileUrl(fitted.path), fitted: true });
  } catch (e) {
    if (e instanceof Limit) return fail(429, e.message);
    console.error("car studio failed", e instanceof Error ? e.message : e);
    return fail(503, "We could not make this picture right now. Please try again, or talk to our team.");
  }
}
