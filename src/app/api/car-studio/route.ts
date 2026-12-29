import { createHash } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { makePicture, picturesReady } from "@/lib/ai-image";
import { anglesFor, carPrompt, COLOURS, fitPrompt, fitsCar, partOf, type Angle } from "@/lib/car-studio";
import { carNames, getCategories, getVehicleOptions, loadProduct } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { fileUrl, imageUrl } from "@/lib/media";
import { rateLimit, visitorHash } from "@/lib/request";
import { publicDb } from "@/lib/supabase/public";
import { serviceDb } from "@/lib/supabase/service";

export const maxDuration = 200;
const DAY = 86_400;
/** New pictures a day. Pictures that exist already are free and do not count. The second number keeps the bill small. */
const PER_VISITOR = 12, PER_DAY = Number(process.env.CAR_STUDIO_DAILY_LIMIT) || 60;

const input = z.object({ brand: z.string().max(80), model: z.string().max(80), colour: z.enum(COLOURS.map((c) => c.key)), angle: z.enum(["front", "side", "rear", "inside"]), product: z.uuid().optional() });
const fail = (status: number, message: string) => Response.json({ message }, { status });
class Limit extends Error {}

const jpeg = (raw: Buffer) => sharp(raw).flatten({ background: "#ffffff" }).resize({ width: 1536, height: 1536, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();

/** One picture of a car, with or without a product. The visitor only sends choices from our own lists. Every picture is made once and then kept for everybody. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return fail(403, "This request did not come from our website.");
  if (!picturesReady()) return fail(503, "Car pictures are not available right now.");
  const read = input.safeParse(await request.json().catch(() => null));
  if (!read.success) return fail(400, "Choose your car and colour first.");
  const { angle } = read.data, colour = COLOURS.find((c) => c.key === read.data.colour)!;
  try {
    const brand = (await getVehicleOptions()).find((v) => v.slug === read.data.brand), model = brand?.models.find((m) => m.slug === read.data.model);
    if (!brand || !model) return fail(400, "Choose your car first.");
    const car = `${brand.name} ${model.name}`, store = serviceDb().storage.from("media");

    /** The kept picture, or a new one. */
    const keep = async (parts: string[], make: () => Promise<Buffer>) => {
      const path = `cars/${createHash("sha256").update(["1", ...parts].join("|")).digest("hex").slice(0, 32)}.webp`;
      const { data } = await store.download(path);
      if (data) return { path, picture: Buffer.from(await data.arrayBuffer()) };
      if (!(await rateLimit(`car-studio:${await visitorHash()}`, PER_VISITOR, DAY))) throw new Limit("You have made all your new pictures for today. Please come back tomorrow, or talk to our team.");
      if (!(await rateLimit("car-studio:everyone", PER_DAY, DAY))) throw new Limit("All new pictures for today are used. Please come back tomorrow, or talk to our team.");
      const picture = await sharp(await make()).resize({ width: 1536, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
      const { error } = await store.upload(path, picture, { contentType: "image/webp", cacheControl: "31536000", upsert: true });
      if (error) throw new Error(`The picture was not kept: ${error.message}`);
      return { path, picture };
    };
    const plain = async (a: Angle): Promise<{ path: string; picture: Buffer }> => {
      // The cabin looks the same for every paint colour. The side and rear are made from the front, so it stays the same car.
      if (a === "inside") return keep([brand.slug, model.slug, a], () => makePicture(carPrompt(car, colour.name, a, false), []));
      if (a === "front") return keep([brand.slug, model.slug, colour.key, a], () => makePicture(carPrompt(car, colour.name, a, false), []));
      return keep([brand.slug, model.slug, colour.key, a], async () => makePicture(carPrompt(car, colour.name, a, true), [await jpeg((await plain("front")).picture)]));
    };

    if (!read.data.product) return Response.json({ url: fileUrl((await plain(angle)).path) });

    const product = await loadProduct(publicDb, "id", read.data.product), category = (await getCategories()).byId.get(product?.category_id ?? ""), part = category && partOf(category.slug);
    if (!product || !part || !anglesFor(category.slug, product.name).includes(angle)) return fail(400, "This product cannot be shown in this view.");
    if (!fitsCar(product.is_universal ? [] : carNames(product.product_compatibility), brand.name, model.name)) return fail(400, "This product is made for another car.");
    const photos = product.product_media.filter((m) => m.role === "photo" && m.media.kind === "image").slice(0, 2).map((m) => m.media);
    const fitted = await keep([brand.slug, model.slug, angle === "inside" ? "" : colour.key, angle, product.id, ...photos.map((m) => m.path ?? "")], async () => {
      const goods = await Promise.all(photos.map(async (m) => {
        const url = imageUrl(m, 960), res = await fetch(url.startsWith("/") ? SITE_URL + url : url);
        if (!res.ok) throw new Error(`Product photo answered ${res.status}`);
        return jpeg(Buffer.from(await res.arrayBuffer()));
      }));
      return makePicture(fitPrompt(car, angle, product.name, category.name, part.place), [await jpeg((await plain(angle)).picture), ...goods]);
    });
    return Response.json({ url: fileUrl(fitted.path) });
  } catch (e) {
    if (e instanceof Limit) return fail(429, e.message);
    console.error("car studio failed", e instanceof Error ? e.message : e);
    return fail(503, "We could not make this picture right now. Please try again, or talk to our team.");
  }
}
