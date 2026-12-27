"use client";
import { usePath } from "@/lib/use-path";

/** The homepage has its own trust strip with the same facts, so the bar appears on every other page. Phones show the first two facts, on one line. */
export function Announcement({ items }: { items: string[] }) {
  if (usePath() === "/" || !items.length) return null;
  return (
    <aside aria-label="Good to know" className="flex flex-wrap items-center justify-center gap-x-5 bg-graphite px-4 sm:gap-x-8 py-2 text-center text-xs font-medium text-white sm:text-sm">
      {items.map((a, i) => <span key={a} className={i > 1 ? "hidden sm:inline" : ""}>{a}</span>)}
    </aside>
  );
}
