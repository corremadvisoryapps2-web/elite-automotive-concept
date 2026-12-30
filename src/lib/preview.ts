import "server-only";
import { randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { Row } from "./types";
import type { PreviewState } from "./preview-types";
import { hash } from "./request";
import { serviceDb } from "./supabase/service";

/** Paid previews: a customer signs in with the email address and the access code that our team gave them. */
export type PreviewCustomer = Row<"preview_customers">;
const COOKIE = "eac-preview", LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // no 0, O, 1, I or L
export const newCode = () => Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("");

/** The cookie depends on the code, so a new code signs every device out. */
const sign = (c: Pick<PreviewCustomer, "id" | "code">) => hash(`preview|${c.id}|${c.code}`);
export async function remember(c: PreviewCustomer) {
  (await cookies()).set(COOKIE, `${c.id}.${sign(c)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 86_400 });
}
export async function forget() { (await cookies()).delete(COOKIE); }

/** The signed-in customer. Null for everybody else, and for a customer who was blocked. */
export async function previewCustomer(): Promise<PreviewCustomer | null> {
  const [id, proof] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^[0-9a-f]{32}$/.test(proof ?? "")) return null;
  const { data } = await serviceDb().from("preview_customers").select("*").eq("id", id).eq("is_active", true).maybeSingle();
  return data && timingSafeEqual(Buffer.from(sign(data)), Buffer.from(proof)) ? data : null;
}
export async function previewState(c: PreviewCustomer): Promise<PreviewState> {
  const { data, error } = await serviceDb().from("preview_unlocks").select("id, product_id, product_name, brand, model, car, year, fuel, colour").eq("customer_id", c.id).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return { email: c.email, left: Math.max(0, c.allowed - data.length), unlocks: data };
}
