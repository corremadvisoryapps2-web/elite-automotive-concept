// Joins every migration into supabase/setup.sql, so a new project can be set up with one paste.
import fs from "node:fs";
const dir = "supabase/migrations/";
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const head = "-- Elite Automotive Concepts: complete database setup. Paste into Supabase > SQL Editor on a NEW, EMPTY project and press Run once.\n-- Generated from supabase/migrations by: npm run db:bundle\n";
fs.writeFileSync("supabase/setup.sql", head + files.map((f) => `\n-- >>> ${f}\n${fs.readFileSync(dir + f, "utf8")}`).join(""));
console.log(`supabase/setup.sql written from ${files.length} files`);
