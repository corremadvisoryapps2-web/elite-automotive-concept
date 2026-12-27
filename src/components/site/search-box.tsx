"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { emit } from "@/lib/track";
import type { NavCategory } from "./header";
import { readSeen, type Seen } from "./recently-viewed";

type Found = { q: string; total: number; products: (Seen & { category: string })[] };

/** Search with suggestions while typing. Opened from the header, so it always starts fresh. */
export function SearchBox({ categories, close }: { categories: NavCategory[]; close: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [seen] = useState(readSeen);
  const term = q.trim();
  useEffect(() => {
    if (term.length < 2) return;
    const stop = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() : null)).then((r: Omit<Found, "q"> | null) => { if (r) setFound({ ...r, q: term }); }).catch(() => {});
    }, 200);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [term]);
  const all = term ? `/products?q=${encodeURIComponent(term)}` : "/products";
  const go = (e: React.FormEvent) => { e.preventDefault(); emit("search", { search_term: term }); close(); router.push(all); };
  const flat = categories.flatMap((c) => [c, ...c.children]);
  const matches = term.length > 1 ? flat.filter((c) => c.name.toLowerCase().includes(term.toLowerCase())).slice(0, 4) : [];
  const shown = term.length > 1 ? found : null;
  const products = shown?.products ?? [];
  return (
    <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-carbon bg-graphite">
      <div className="wrap py-4 lg:py-6">
        <form role="search" action="/products" onSubmit={go} className="flex gap-2">
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <input id="site-search" name="q" type="search" autoFocus autoComplete="off" maxLength={100} placeholder="Product, car model or SKU" className="field" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn btn-primary">Search</button>
        </form>
        <p role="status" className="sr-only">{shown ? `${shown.total} ${shown.total === 1 ? "product" : "products"} found` : ""}</p>
        {(matches.length > 0 || term.length < 2) && (
          <ul aria-label="Categories" className="mt-4 flex flex-wrap gap-2">
            {(term.length < 2 ? categories : matches).map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`} onClick={close} className="flex min-h-11 items-center border border-edge px-3.5 text-sm font-medium text-white hover:border-electric hover:text-electric">{c.name}</Link></li>)}
          </ul>
        )}
        {term.length < 2 && seen.length > 0 && <Results title="Recently viewed" items={seen.slice(0, 4)} close={close} />}
        {products.length > 0 && <Results title="Products" items={products} close={close} />}
        {shown && shown.total > products.length && <Link href={all} onClick={close} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-electric">See all {shown.total} results<ArrowRight className="size-4" aria-hidden="true" /></Link>}
        {shown && !shown.total && shown.q === term && <p className="mt-4">Nothing found for “{term}”. Try a shorter word, or a car name.</p>}
      </div>
    </div>
  );
}

const Results = ({ title, items, close }: { title: string; items: (Seen & { category?: string })[]; close: () => void }) => (
  <div className="mt-4">
    <p className="text-sm font-semibold text-white">{title}</p>
    <ul className="mt-1 divide-y divide-carbon">
      {items.map((p) => (
        <li key={p.slug}><Link href={`/products/${p.slug}`} onClick={close} className="group flex items-center gap-4 py-2.5">
          {p.photo ? <img src={p.photo} alt="" className="size-13 shrink-0 object-cover" /> : <span className="size-13 shrink-0 bg-carbon" />}
          <span className="min-w-0"><span className="block font-semibold text-white group-hover:text-electric">{p.name}</span>{p.category && <span className="block text-sm">{p.category}</span>}</span>
        </Link></li>
      ))}
    </ul>
  </div>
);
