"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { newCode } from "../preview";
import { forgetRefused, studioLimits } from "../studio-limit";
import type { ActionState } from "../types";
import { check, refreshSite, run, text, uuid } from "./helpers";

const whole = (name: string, min: number, max: number) => z.string().trim().regex(/^\d+$/, `${name}: please write a whole number.`).transform(Number).refine((n) => n >= min && n <= max, `${name}: choose a number from ${min} to ${max}.`);
export async function saveStudioSettings(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("super");
    const v = z.object({ preview_price: whole("Price", 0, 100000), daily_limit: whole("Daily limit", 0, 500) }).parse(Object.fromEntries(form)), old = await studioLimits();
    check(await db.from("studio_settings").update(v).eq("id", 1).select("id").single());
    await forgetRefused(old.daily);
    refreshSite();
    return { message: v.daily_limit ? `Saved. At most ${v.daily_limit} new pictures a day from now on.` : "Saved. No new pictures are made from now on." };
  });
}

/** After the customer has paid: their email address may see this number of products. */
export async function addPreviewCustomer(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("super");
    const v = z.object({
      email: z.string().trim().toLowerCase().pipe(z.email("Please enter a valid email address.").max(254)), name: text(80, "Name"), note: text(300, "Note"), allowed: whole("Number of products", 1, 500),
      phone: z.string().transform((p) => p.replace(/[\s().-]/g, "")).pipe(z.union([z.literal(""), z.string().regex(/^\+?[0-9]{10,15}$/, "Please enter a phone number with at least 10 digits, or leave it empty.")])),
    }).parse(Object.fromEntries(form));
    if (check(await db.from("preview_customers").select("id").eq("email", v.email).maybeSingle()).data) throw new ActionError("This email is already in the list below. Use “Add products” there.");
    check(await db.from("preview_customers").insert({ ...v, code: newCode() }));
    return { message: "Customer added. Now send them the access code." };
  });
}
export async function addProducts(id: string, more: number) {
  return run(async () => {
    const { db } = await authorise("super"), n = z.number().int().min(-500).max(500).parse(more);
    const { data } = check(await db.from("preview_customers").select("allowed, preview_unlocks(id)").eq("id", uuid.parse(id)).single()), allowed = data!.allowed + n;
    if (allowed < data!.preview_unlocks.length) throw new ActionError("The customer has already used these products.");
    if (allowed > 500) throw new ActionError("One customer can have at most 500 products.");
    check(await db.from("preview_customers").update({ allowed }).eq("id", id).select("id").single());
    return { message: `Saved. This customer can see ${allowed} ${allowed === 1 ? "product" : "products"} in total.` };
  });
}
export async function setPreviewActive(id: string, on: boolean) {
  return run(async () => {
    const { db } = await authorise("super");
    check(await db.from("preview_customers").update({ is_active: z.boolean().parse(on) }).eq("id", uuid.parse(id)).select("id").single());
    return { message: on ? "The customer can use their previews again." : "Blocked. The customer cannot open their previews." };
  });
}
export async function renewCode(id: string) {
  return run(async () => {
    const { db } = await authorise("super");
    check(await db.from("preview_customers").update({ code: newCode() }).eq("id", uuid.parse(id)).select("id").single());
    return { message: "New code made. The old code no longer works." };
  });
}
export async function deletePreviewCustomer(id: string) {
  return run(async () => {
    const { db } = await authorise("super");
    check(await db.from("preview_customers").delete().eq("id", uuid.parse(id)));
    return { message: "Customer deleted." };
  });
}
