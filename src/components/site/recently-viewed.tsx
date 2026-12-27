"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export type Seen = { slug: string; name: string; photo: string | null };
const KEY = "eac-seen";
/** Kept only on the visitor's own device. */
export const readSeen = (): Seen[] => {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x): x is Seen => typeof x?.slug === "string" && typeof x?.name === "string").slice(0, 9) : []; } catch { return []; }
};

export function RecentlyViewed({ current }: { current: Seen }) {
  const [list, setList] = useState<Seen[]>([]);
  const { slug, name, photo } = current;
  useEffect(() => {
    const others = readSeen().filter((x) => x.slug !== slug);
    queueMicrotask(() => setList(others.slice(0, 6)));
    try { localStorage.setItem(KEY, JSON.stringify([{ slug, name, photo }, ...others].slice(0, 9))); } catch { /* private mode */ }
  }, [slug, name, photo]);
  if (!list.length) return null;
  return (
    <section aria-labelledby="seen" className="border-t border-carbon"><div className="wrap py-12">
      <h2 id="seen" className="mb-6 font-heading text-3xl font-bold">Recently viewed</h2>
      <ul className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6">
        {list.map((p) => <li key={p.slug} className="w-36 shrink-0 lg:w-auto"><Link href={`/products/${p.slug}`} className="group block"><span className="block aspect-square overflow-hidden bg-graphite">{p.photo && <img src={p.photo} alt="" loading="lazy" className="size-full object-cover" />}</span><span className="mt-2 line-clamp-2 block text-sm font-semibold text-white group-hover:text-electric">{p.name}</span></Link></li>)}
      </ul>
    </div></section>
  );
}
