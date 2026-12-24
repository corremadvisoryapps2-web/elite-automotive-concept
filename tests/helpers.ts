import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

export const env = Object.fromEntries(fs.readFileSync(".env.local", "utf8").split("\n").filter((l) => /^[A-Z]/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
if (!/127\.0\.0\.1|localhost/.test(env.NEXT_PUBLIC_SUPABASE_URL)) throw new Error("These tests create and delete data. They only run against a local database.");
export const client = (key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) => createClient(env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
export const service = client(env.SUPABASE_SECRET_KEY);
