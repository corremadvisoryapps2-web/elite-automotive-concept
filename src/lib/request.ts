import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { serviceDb } from "./supabase/service";

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

const secret = () => {
  const s = process.env.VISITOR_HASH_SECRET;
  if (!s || s.length < 20) throw new Error('Missing setting "VISITOR_HASH_SECRET" (20+ characters). See docs/SETUP.md.');
  return s;
};
export const hash = (value: string) => createHash("sha256").update(`${secret()}|${value}`).digest("hex").slice(0, 32);

/** Anonymous visitor code. Changes every day, so nobody can be followed over time. */
export async function visitorHash(): Promise<string> {
  const day = new Date().toISOString().slice(0, 10);
  return hash(`${day}|${await clientIp()}|${(await headers()).get("user-agent") ?? ""}`);
}

/** Refuses requests that another website sends in the visitor's name. */
export function fromOurSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  return !!origin && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

/** Returns false once the limit is passed. If the check itself fails, the request is refused. */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await serviceDb().rpc("hit_rate_limit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
  if (error) console.error("rate limit check failed", error.message);
  return data === true;
}
