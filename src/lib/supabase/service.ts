import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";
import { SUPABASE_URL } from "../env";
import { cleanKey } from "../secret";

/**
 * Full-access client. It bypasses row-level security, so only use it after checking permissions,
 * and only for work visitors or admins cannot do directly: storing reviews, files, user accounts, tracking.
 */
export function serviceDb() {
  const key = cleanKey("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY);
  return createClient<Database>(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
