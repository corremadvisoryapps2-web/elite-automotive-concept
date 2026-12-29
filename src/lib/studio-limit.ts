import "server-only";
import { serviceDb } from "./supabase/service";

export const EVERYONE = "car-studio:everyone", DAY = 86_400;

/** How many new AI car pictures may be made in a day. Set by the Super Admin. */
export async function studioLimits() {
  const { data, error } = await serviceDb().from("studio_settings").select("daily_limit, visitor_limit").eq("id", 1).single();
  if (error) throw new Error(`The picture limit could not be read: ${error.message}`);
  return { daily: data.daily_limit, visitor: data.visitor_limit };
}
/** New pictures in the current 24 hours, and when the count starts again. */
export async function studioUse(daily: number): Promise<{ used: number; again: string | null }> {
  const { data } = await serviceDb().from("rate_limits").select("hits, window_start").eq("key", EVERYONE).maybeSingle(), end = data ? Date.parse(data.window_start) + DAY * 1000 : 0;
  return data && end > Date.now() ? { used: Math.min(data.hits, daily), again: new Date(end).toISOString() } : { used: 0, again: null };
}
/** Refused tries are counted too. Without this, a higher limit would not help until the next day. */
export async function forgetRefused(old: { daily: number; visitor: number }) {
  const db = serviceDb();
  await Promise.all([db.from("rate_limits").update({ hits: old.daily }).eq("key", EVERYONE).gt("hits", old.daily), db.from("rate_limits").update({ hits: old.visitor }).like("key", "car-studio:%").neq("key", EVERYONE).gt("hits", old.visitor)]);
}
