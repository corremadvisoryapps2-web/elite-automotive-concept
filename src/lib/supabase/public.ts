import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";
import { SUPABASE_KEY, SUPABASE_URL } from "../env";

/** Everything the public website reads carries this tag. Admin saves clear it, so changes show immediately. */
export const SITE_TAG = "site";

const make = (init: RequestInit & { next?: { revalidate?: number; tags?: string[] } }) =>
  createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (url, options) => fetch(url, { ...options, ...init }) },
  });

/** Reads as an anonymous visitor (row-level security applies) and caches the answer. */
export const publicDb = make({ next: { revalidate: 3600, tags: [SITE_TAG] } });
/** Same access, never cached. Used for free-text searches. */
export const publicDbLive = make({ cache: "no-store" });
