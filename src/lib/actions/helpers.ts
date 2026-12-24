import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { ActionError } from "../auth";
import { SITE_TAG } from "../supabase/public";
import type { ActionState } from "../types";

type DbError = { code?: string; message: string; details?: string | null };

/** Turns database errors into sentences a shop owner can act on. */
export function friendly(e: DbError): string {
  const all = `${e.message} ${e.details ?? ""}`;
  if (e.code === "23505") {
    if (all.includes("sku")) return "This SKU is already used by another product.";
    if (all.includes("slug")) return "This web address (slug) is already in use. Please choose a different one.";
    return "This already exists.";
  }
  if (e.code === "23503") {
    if (all.includes("categories")) return "This category still contains products or subcategories. Move them first.";
    if (all.includes("compatibility")) return "Products still use this vehicle. Remove it from those products first.";
    return "This is still in use elsewhere, so it cannot be removed.";
  }
  if (e.code === "42501") return "You do not have permission to do this.";
  if (e.code === "23514") {
    if (all.includes("policy_needs_owner_approval")) return "This policy still contains [OWNER TO CONFIRM] points. Complete them before publishing.";
    return /^[A-Z].*\.$/.test(e.message) ? e.message : "One of the values is not allowed. Please check the form.";
  }
  console.error("database error", e);
  return "The change could not be saved. Please try again.";
}
export function check<T extends { error: DbError | null }>(result: T): T {
  if (result.error) throw new ActionError(friendly(result.error));
  return result;
}

/** Clears every cached public page, so the change is live on the next visit. */
export function refreshSite() {
  updateTag(SITE_TAG);
  revalidatePath("/", "layout");
}

export async function run<D>(work: () => Promise<{ message: string; data?: D }>): Promise<NonNullable<ActionState<D>>> {
  try {
    return { ok: true, ...(await work()) };
  } catch (e) {
    if (e instanceof ActionError) return { ok: false, message: e.message };
    if (e instanceof z.ZodError) return { ok: false, message: e.issues[0]?.message ?? "Please check the form." };
    if (e && typeof e === "object" && "digest" in e && String(e.digest).startsWith("NEXT_")) throw e;   // redirects
    console.error(e);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}

export const text = (max: number, label: string) => z.string().trim().max(max, `${label} is too long (maximum ${max} characters).`).default("");
export const uuid = z.uuid("Something is missing. Please refresh the page and try again.");
export const slug = z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "The web address can only contain small letters, numbers and dashes.").max(160);
/** Internal path, https link, or the special #contact popup link. */
export const link = z.string().trim().max(300).refine((v) => v === "" || v === "#contact" || /^\/(?!\/)/.test(v) || /^https:\/\//.test(v), "Links must start with / or https://");
export const flag = (form: FormData, name: string) => form.get(name) === "on" || form.get(name) === "true";
