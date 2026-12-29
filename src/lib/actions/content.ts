"use server";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import type { ActionState } from "../types";
import { check, flag, link, refreshSite, run, text, uuid } from "./helpers";

const optionalId = z.union([z.literal(""), uuid]);

export async function saveSection(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("content");
    const v = z.object({
      page: z.enum(["home", "about", "contact"]), key: z.string().max(40), heading: text(200, "Heading"), body: text(5000, "Text"),
      cta_label: text(60, "Button text").optional(), cta_href: link.optional(), cta2_label: text(60, "Button text").optional(), cta2_href: link.optional(), media_id: optionalId.optional(),
      items: z.string().optional(), before_media_id: optionalId.optional(),
    }).parse(Object.fromEntries(form));
    const items = v.before_media_id !== undefined ? (v.before_media_id ? [{ title: "Before", media_id: v.before_media_id }] : []) : v.items === undefined ? undefined : z.array(z.object({ icon: z.string().max(30).optional(), title: z.string().trim().min(1, "Every item needs a title.").max(120), text: z.string().trim().max(500).optional(), product: z.string().regex(/^[a-z0-9-]{1,120}$/).optional(), photo: z.number().int().min(1).max(30).optional(), points: z.array(z.object({ label: z.string().trim().min(1, "Every marker needs a name.").max(40), photo: z.number().int().min(1).max(30), x: z.number().min(0).max(100), y: z.number().min(0).max(100) })).max(8).optional() })).max(12).parse(JSON.parse(v.items));
    const { page, key, media_id, heading, body, cta_label, cta_href, cta2_label, cta2_href } = v;
    check(await db.from("page_sections").update({ heading, body, cta_label, cta_href, cta2_label, cta2_href, items, media_id: media_id === undefined ? undefined : media_id || null, is_visible: flag(form, "is_visible") }).eq("page", page).eq("key", key).select("key").single());
    refreshSite();
    return { message: "Saved. The website is updated." };
  });
}

export async function saveFaq(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("content");
    const v = z.object({ id: optionalId, question: z.string().trim().min(3, "Enter a question.").max(300), answer: z.string().trim().min(1, "Enter an answer.").max(3000) }).parse(Object.fromEntries(form));
    const row = { question: v.question, answer: v.answer, is_published: flag(form, "is_published") };
    check(v.id ? await db.from("faqs").update(row).eq("id", v.id) : await db.from("faqs").insert({ ...row, sort_order: 999 }));
    refreshSite();
    return { message: "Question saved." };
  });
}
export async function deleteFaq(id: string) {
  return run(async () => {
    const { db } = await authorise("content");
    check(await db.from("faqs").delete().eq("id", uuid.parse(id)));
    refreshSite();
    return { message: "Question deleted." };
  });
}

export async function savePolicy(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("settings");
    const v = z.object({ slug: z.string().max(60), title: z.string().trim().min(2, "Enter a title.").max(120), body: z.string().trim().max(40000) }).parse(Object.fromEntries(form));
    const is_published = flag(form, "is_published");
    if (is_published && /\[OWNER TO CONFIRM/i.test(v.body)) throw new ActionError("This policy still contains [OWNER TO CONFIRM] points. Complete or delete them, then publish. To keep your progress, save it with “Published” switched off.");
    if (is_published && v.body.length < 50) throw new ActionError("Write the policy before publishing it.");
    check(await db.from("policy_pages").update({ title: v.title, body: v.body, is_published, published_at: is_published ? new Date().toISOString() : null }).eq("slug", v.slug).select("slug").single());
    refreshSite();
    return { message: is_published ? "Policy saved and published." : "Policy saved. It is not public yet." };
  });
}

export async function saveSettings(_: ActionState, form: FormData) {
  return run(async () => {
    const { db } = await authorise("settings");
    const raw = Object.fromEntries(form) as Record<string, string>;
    const digits = (s = "") => s.replace(/[\s().-]/g, "");
    let whatsapp = digits(raw.whatsapp_number).replace(/^\+/, "").replace(/^0+/, "");
    if (/^[6-9]\d{9}$/.test(whatsapp)) whatsapp = `91${whatsapp}`;            // ten-digit Indian mobile
    let phone = digits(raw.phone_number);
    if (/^[6-9]\d{9}$/.test(phone)) phone = `+91${phone}`;
    const v = z.object({
      company_name: z.string().trim().min(2, "Enter the company name.").max(120), tagline: text(160, "Tagline"), logo_media_id: optionalId,
      footer_description: text(600, "Footer text"),
      whatsapp_number: z.string().regex(/^([1-9]\d{7,14})?$/, "Enter the WhatsApp number with country code, for example +91 followed by ten digits."),
      phone_number: z.string().regex(/^(\+?\d{6,15})?$/, "Enter a valid calling number."),
      instagram_username: z.string().regex(/^[A-Za-z0-9._]{0,30}$/, "Enter only the Instagram username."),
      email: z.union([z.literal(""), z.email("Enter a valid business email.")]), address: text(500, "Address"), business_hours: text(500, "Business hours"), grievance_contact: text(500, "Grievance contact"), importer_details: text(500, "Importer details"),
      shipping_info: text(2000, "Shipping information"), cod_conditions: text(2000, "COD conditions"),
      ga4_id: z.string().trim().toUpperCase().regex(/^(G-[A-Z0-9]{4,20})?$/, "The Google Analytics ID looks like G-XXXXXXXXXX."),
      google_site_verification: z.string().trim().regex(/^[A-Za-z0-9_-]{0,100}$/, "Paste only the code from the content=\"…\" part."),
    }).parse({ ...raw, whatsapp_number: whatsapp, phone_number: phone, instagram_username: (raw.instagram_username ?? "").trim().replace(/^.*instagram\.com\//, "").replace(/^@/, "").replace(/[/?].*$/, "") });
    const social_links = z.array(z.object({ label: z.string().trim().min(1, "Every social link needs a name.").max(40), url: z.url({ protocol: /^https$/, error: "Social links must start with https://" }).max(300) })).max(8).parse(JSON.parse(raw.social_links || "[]"));
    check(await db.from("site_settings").update({ ...v, logo_media_id: v.logo_media_id || null, social_links }).eq("id", 1).select("id").single());
    refreshSite();
    return { message: "Settings saved. The website is updated." };
  });
}
