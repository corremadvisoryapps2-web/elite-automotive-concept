import { createHash } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { makePicture, studioMode } from "@/lib/ai-image";
import { carPrompt, COLOURS, fitPrompt, fitsCar, MAX_FITTED, partOf, placeFor, seenFrom, type Angle } from "@/lib/car-studio";
import { carNames, getCategories, getVehicleOptions, loadProduct } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { fileUrl, imageUrl } from "@/lib/media";
import { rateLimit, visitorHash } from "@/lib/request";
import { publicDb } from "@/lib/supabase/public";
import { DAY, EVERYONE, studioLimits } from "@/lib/studio-limit";
import { serviceDb } from "@/lib/supabase/service";

export const maxDuration = 200;

const input = z.object({
  brand: z.string().max(80), model: z.string().max(80), year: z.number().int().min(1950).max(new Date().getFullYear() + 1).optional(),
  colour: z.enum(COLOURS.map((c) => c.key)), angle: z.enum(["front", "side", "rear", "inside"]), parts: z.array(z.uuid()).max(MAX_FITTED).default([]),
});
const fail = (status: number, message: string) => Response.json({ message }, { status });
class Limit extends Error {}

const jpeg = (raw: Buffer) => sharp(raw).flatten({ background: "#ffffff" }).resize({ width: 1536, height: 1536, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();

const site = async (url: string) => {
  const res = await fetch(url.startsWith("/") ? SITE_URL + url : url);
  if (!res.ok) throw new Error(`Picture answered ${res.status}`);
  return jpeg(Buffer.from(await res.arrayBuffer()));
};

/** One picture of a car, with or without parts. The visitor only sends choices from our own lists. Every picture is made once and then kept for everybody. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return fail(403, "This request did not come from our website.");
  if (!studioMode()) return fail(503, "Car pictures are not available right now.");
  const read = input.safeParse(await request.json().catch(() => null));
  if (!read.success) return fail(400, "Choose your car and colour first.");
  const { angle, year } = read.data, colour = COLOURS.find((c) => c.key === read.data.colour)!;
  try {
    const brand = (await getVehicleOptions()).find((v) => v.slug === read.data.brand), model = brand?.models.find((m) => m.slug === read.data.model);
    if (!brand || !model) return fail(400, "Choose your car first.");
    const car = { name: `${brand.name} ${model.name}`, model: model.name, year }, store = serviceDb().storage.from("media");
    const hash = (...of: string[]) => createHash("sha256").update(of.join("|")).digest("hex").slice(0, 24);
    // One folder for each car, so that a new colour can start from a picture of the same car that exists already.
    const folder = `cars/${hash("2", brand.slug, model.slug, String(year ?? ""))}`;

    const kept = async (name: string) => { const { data } = await store.download(`${folder}/${name}.webp`); return data && Buffer.from(await data.arrayBuffer()); };
    /** The kept picture, or a new one. */
    const keep = async (name: string, make: () => Promise<Buffer>) => {
      const path = `${folder}/${name}.webp`, old = await kept(name);
      if (old) return { path, picture: old };
      // Pictures that exist already are free and do not count.
      const limit = await studioLimits();
      if (!limit.daily) throw new Limit("New pictures are switched off right now. Please talk to our team.");
      if (!(await rateLimit(`car-studio:${await visitorHash()}`, limit.visitor, DAY))) throw new Limit("You have made all your new pictures for today. Please come back tomorrow, or talk to our team.");
      if (!(await rateLimit(EVERYONE, limit.daily, DAY))) throw new Limit("All new pictures for today are used. Please come back tomorrow, or talk to our team.");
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

    if (!read.data.parts.length) return Response.json({ url: fileUrl((await plain(angle)).path) });

    const { byId } = await getCategories(), products = await Promise.all([...new Set(read.data.parts)].map((id) => loadProduct(publicDb, "id", id)));
    const chosen = products.flatMap((p) => { const c = byId.get(p?.category_id ?? ""), part = c && partOf(c.slug); return p && c && part ? [{ id: p.id, name: p.name, category: c.slug, kind: c.name, place: placeFor(c.slug, p.name), product: p }] : []; });
    const parts = seenFrom(chosen, angle);
    if (parts.length !== products.length) return fail(400, "One of these parts cannot be shown in this view.");
    if (parts.some(({ product: p }) => !fitsCar(p.is_universal ? [] : carNames(p.product_compatibility), brand.name, model.name))) return fail(400, "One of these parts is made for another car.");
    const photos = parts.map(({ product }) => product.product_media.find((m) => m.role === "photo" && m.media.kind === "image")?.media);
    if (photos.some((m) => !m)) return fail(400, "One of these parts has no photo yet.");
    const fitted = await keep(`${angle}${angle === "inside" ? "" : `-${colour.key}`}-${hash(...parts.map((p, i) => `${p.id}:${photos[i]!.path}`))}`, async () => {
      const goods = await Promise.all(photos.map((m) => site(imageUrl(m!, 960))));
      return makePicture(fitPrompt(car.name, angle, parts.map((p) => ({ name: p.name, category: p.kind, place: p.place }))), [await jpeg((await plain(angle)).picture), ...goods]);
    });
    return Response.json({ url: fileUrl(fitted.path) });
  } catch (e) {
    if (e instanceof Limit) return fail(429, e.message);
    console.error("car studio failed", e instanceof Error ? e.message : e);
    return fail(503, "We could not make this picture right now. Please try again, or talk to our team.");
  }
}
