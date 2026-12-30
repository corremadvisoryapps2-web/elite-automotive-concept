"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { COLOURS } from "../car-studio";
import { getPlannerParts } from "../data";
import { SITE_URL } from "../env";
import { carName, fitOf, FUELS } from "../fit";
import { MAX_PARTS, planCost, planQuery } from "../planner";
import { clientIp, hash, rateLimit } from "../request";
import { serviceDb } from "../supabase/service";
import type { Json } from "../database.types";
import type { ActionState } from "../types";
import { check, run, text, uuid } from "./helpers";

const word = z.string().trim().max(60).default("");
const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "Your name is too long."),
  phone: z.string().transform((v) => v.replace(/[\s().-]/g, "")).pipe(z.string().regex(/^\+?[0-9]{10,15}$/, "Please enter a phone number with at least 10 digits.")),
  email: z.union([z.literal(""), z.email("Please enter a valid email address, or leave it empty.").max(254)]).default(""),
  city: text(80, "City"), budget: text(60, "Budget"), message: text(1500, "Message"), contact_by: z.enum(["whatsapp", "call"]).default("whatsapp"),
  plan: z.string().max(4000).transform((v, c) => { try { return JSON.parse(v); } catch { c.addIssue("Please reload the page and try again."); return z.NEVER; } }).pipe(z.object({
    car: z.object({ brand: word, brandName: word, model: word, modelName: word, variant: word, fuel: z.union([z.literal(""), z.enum(FUELS)]).default(""), year: z.number().int().min(1950).max(2100).nullable() }),
    colour: z.string().max(20), parts: z.array(uuid).min(1, "Choose at least one part first.").max(MAX_PARTS),
  })),
});
const THANKS = "Thank you! We have received your build. Our team will contact you with a quotation.";

/** Public: stores a build request. Names, prices and totals are read again from the database, never taken from the browser. */
export async function sendEnquiry(_: ActionState, form: FormData) {
  return run(async () => {
    if (form.get("website") || Date.now() - Number(form.get("started") ?? 0) < 3000) return { message: THANKS };     // bots
    if (form.get("consent") !== "on") throw new ActionError("Please tick the box so we can store your details and answer you.");
    const v = schema.parse(Object.fromEntries([...form.entries()].filter(([, x]) => typeof x === "string"))), { car, parts } = v.plan;
    if (!car.brandName || !car.modelName) throw new ActionError("Please choose your car first.");
    if (!(await rateLimit(`enquiry:${hash(await clientIp())}`, 5, 3600))) throw new ActionError("You have sent several requests recently. Please message us on WhatsApp.");
    const found = await getPlannerParts(parts), items = parts.flatMap((id) => found.find((p) => p.id === id) ?? []);
    if (!items.length) throw new ActionError("These parts are no longer available. Please choose again.");
    const cost = planCost(items), colour = COLOURS.find((c) => c.key === v.plan.colour);
    check(await serviceDb().from("enquiries").insert({
      name: v.name, phone: v.phone, email: v.email.toLowerCase(), city: v.city, budget: v.budget, message: v.message, contact_by: v.contact_by,
      car: [carName(car), car.fuel].filter(Boolean).join(", "), colour: colour?.name ?? "", parts_total: cost.parts, fitting_total: cost.fitting, to_quote: cost.toQuote,
      items: items.map((i) => ({ name: i.name, slug: i.slug, price: i.price, from: i.from, fitting: i.fitting, unverified: i.unverified, fit: fitOf(i, car).fit })) as unknown as Json,
      link: `${SITE_URL}/build-your-car?${planQuery({ car, colour: colour?.key ?? "white", parts: items.map((i) => i.id) })}`.slice(0, 600),
    }));
    return { message: THANKS };
  });
}

export async function markEnquiry(id: string, done: boolean) {
  return run(async () => {
    const { db } = await authorise("enquiries");
    check(await db.from("enquiries").update({ is_done: z.boolean().parse(done) }).eq("id", uuid.parse(id)).select("id").single());
    return { message: done ? "Marked as answered." : "Moved back to new." };
  });
}
export async function deleteEnquiry(id: string) {
  return run(async () => {
    const { db } = await authorise("enquiries");
    check(await db.from("enquiries").delete().eq("id", uuid.parse(id)));
    return { message: "Request deleted." };
  });
}
