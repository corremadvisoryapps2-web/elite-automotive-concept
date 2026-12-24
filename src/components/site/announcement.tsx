"use client";
import { usePathname } from "next/navigation";

/** The homepage has its own trust strip with the same facts, so the bar appears on every other page. */
export function Announcement({ items }: { items: string[] }) {
  if (usePathname() === "/" || !items.length) return null;
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-8 bg-graphite px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
      {items.map((a) => <span key={a}>{a}</span>)}
    </p>
  );
}
