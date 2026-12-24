import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";
import { SUPABASE_URL } from "../env";

/**
 * Full-access client. It bypasses row-level security, so only use it after checking permissions,
 * and only for work visitors or admins cannot do directly: storing reviews, files, user accounts, tracking.
 */
export function serviceDb() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('Missing setting "SUPABASE_SECRET_KEY". See docs/SETUP.md.');
  return createClient<Database>(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
