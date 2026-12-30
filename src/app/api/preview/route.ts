import { z } from "zod";
import { studioMode } from "@/lib/ai-image";
import { COLOURS, fitsCar, viewsFor } from "@/lib/car-studio";
import { carNames, getCategories, getVehicleOptions, loadProduct } from "@/lib/data";
import { carName, FUELS } from "@/lib/fit";
import { forget, previewCustomer, previewState, remember } from "@/lib/preview";
import { clientIp, fromOurSite, hash, rateLimit } from "@/lib/request";
import { publicDb } from "@/lib/supabase/public";
import { serviceDb } from "@/lib/supabase/service";

const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status: number, message: string) => answer({ message }, status);
const STRANGER = "This request did not come from our website.", WRONG = "This email and code do not match. Please check both, or talk to our team.";

/** Who is signed in on this device. */
export async function GET() {
  const c = await previewCustomer();
  return answer({ customer: c && await previewState(c) });
}
/** Sign in. Every wrong answer sounds the same, so nobody can find out which email addresses are customers. */
export async function POST(request: Request) {
  if (!fromOurSite(request)) return fail(403, STRANGER);
  const read = z.object({ email: z.string().trim().toLowerCase().pipe(z.email().max(254)), code: z.string().max(40).transform((v) => v.toUpperCase().replace(/[^A-Z0-9]/g, "")) }).safeParse(await request.json().catch(() => null));
  if (!read.success) return fail(400, "Please enter your email address and your access code.");
  const { email, code } = read.data;
  if (!(await rateLimit(`preview-login:${hash(await clientIp())}`, 20, 900)) || !(await rateLimit(`preview-login:${hash(email)}`, 10, 900))) return fail(429, "Too many tries. Please wait 15 minutes, or talk to our team.");
  const db = serviceDb(), { data: c } = await db.from("preview_customers").select("*").eq("email", email).eq("is_active", true).maybeSingle();
  if (!c || c.code !== code) return fail(401, WRONG);
  await db.from("preview_customers").update({ last_seen_at: new Date().toISOString() }).eq("id", c.id);
  await remember(c);
  return answer({ customer: await previewState(c) });
}
export async function DELETE(request: Request) {
  if (!fromOurSite(request)) return fail(403, STRANGER);
  await forget();
  return answer({ customer: null });
}

const wanted = z.object({ brand: z.string().max(80), model: z.string().max(80), year: z.number().int().min(1950).max(new Date().getFullYear() + 1).nullable(), fuel: z.union([z.literal(""), z.enum(FUELS)]).default(""), colour: z.enum(COLOURS.map((c) => c.key)), product: z.uuid() });
/** Unlocks one product on one car. The same choice again is free. */
export async function PUT(request: Request) {
  if (!fromOurSite(request)) return fail(403, STRANGER);
  if (!studioMode()) return fail(503, "Car previews are not available right now. Nothing was used.");
  const c = await previewCustomer();
  if (!c) return fail(401, "Please sign in with your access code first.");
  const read = wanted.safeParse(await request.json().catch(() => null));
  if (!read.success) return fail(400, "Choose your car, colour and product first.");
  const v = read.data, brand = (await getVehicleOptions()).find((x) => x.slug === v.brand), model = brand?.models.find((x) => x.slug === v.model);
  if (!brand || !model) return fail(400, "Choose your car first.");
  const [{ byId }, p] = await Promise.all([getCategories(), loadProduct(publicDb, "id", v.product)]), category = byId.get(p?.category_id ?? "")?.slug ?? "";
  if (!p || !viewsFor(category, p.name).length || !p.product_media.some((m) => m.role === "photo" && m.media.kind === "image")) return fail(400, "This product cannot be shown in a picture.");
  if (!fitsCar(p.is_universal ? [] : carNames(p.product_compatibility), brand.name, model.name)) return fail(400, "This product is made for another car.");
  const { data: id, error } = await serviceDb().rpc("use_preview", { p_customer: c.id, p_product: p.id, p_name: p.name, p_brand: brand.slug, p_model: model.slug, p_car: carName({ brandName: brand.name, modelName: model.name, variant: "", year: v.year }), p_year: v.year ?? 0, p_fuel: v.fuel, p_colour: v.colour });
  if (error) { console.error("preview unlock failed", error.message); return fail(503, "Something went wrong. Nothing was used. Please try again."); }
  if (!id) return fail(402, "You have used all your products. Talk to our team to unlock more.");
  return answer({ id, customer: await previewState(c) });
}
