// Public settings. Safe to use in the browser.
// (Next.js only replaces NEXT_PUBLIC_ values when they are written out in full like this.)
function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Missing setting "${name}". Add it to .env.local or to Vercel > Settings > Environment Variables. See docs/SETUP.md.`);
  return value;
}
export const SUPABASE_URL = required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/$/, "");
export const SUPABASE_KEY = required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
export const SITE_URL = required("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL).replace(/\/$/, "");
