"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { estimate, quoteMessage, type QuoteItem } from "@/lib/quote";
import { useWishlist } from "@/lib/wishlist";
import type { ProductCard } from "@/lib/types";
import { ContactButton } from "./contact";
import { ProductGrid } from "./product-card";

type Item = QuoteItem & { id: string; category: string; photo: string | null; unverified: boolean; out: boolean };
export function WishlistView({ siteUrl }: { siteUrl: string }) {
  const { ids, toggle } = useWishlist();
  const [found, setFound] = useState<Item[] | null>(null), [more, setMore] = useState<{ car: string; href: string; products: ProductCard[] } | null>(null), [failed, setFailed] = useState(false), [car, setCar] = useState(""), [attempt, setAttempt] = useState(0), [asked, setAsked] = useState<string[]>([]);
  const key = ids.join(","), missing = !found || ids.some((id) => !asked.includes(id));
  useEffect(() => {
    if (!key || !missing) return;
    const stop = new AbortController();
    fetch(`/api/wishlist?ids=${key}`, { signal: stop.signal }).then(async (r) => { if (!r.ok) throw new Error(); const data = await r.json(); setFound(data.products); setAsked(key.split(",")); setMore(data.suggestions); setFailed(false); }).catch(() => { if (!stop.signal.aborted) setFailed(true); });
    return () => stop.abort();
  }, [attempt, key, missing]);

  if (!ids.length) return (
    <div className="max-w-xl"><p className="text-lg leading-relaxed">Your wishlist is empty. Press the heart on any product to save it here. Then ask for one quotation for everything.</p>
      <div className="mt-7 flex flex-wrap gap-3"><Link href="/products" className="btn btn-primary min-h-13 px-7">Explore All Products</Link><Link href="/cars" className="btn btn-outline min-h-13 px-7">Shop by Car</Link></div></div>
  );
  if (failed) return <div><p role="alert">Your wishlist could not be loaded.</p><button type="button" className="btn btn-outline mt-4" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try Again</button></div>;
  if (!found) return <p role="status">Loading your wishlist…</p>;
  const items = ids.flatMap((id) => found.find((f) => f.id === id) ?? []), sum = estimate(items);
  const ideas = more?.products.filter((p) => !ids.includes(p.id)) ?? [];
  return (
    <>
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
      <ul className="divide-y divide-carbon border-y border-carbon">{items.map((p) => (
        <li key={p.id} className="flex items-center gap-4 py-4 sm:gap-6">
          <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true" className="size-20 shrink-0 bg-graphite sm:size-28">{p.photo && <img src={p.photo} alt="" className="size-full object-cover" />}</Link>
          <div className="min-w-0 flex-1"><Link href={`/products/${p.slug}`} className="font-heading text-xl leading-tight font-semibold text-white hover:text-electric sm:text-2xl">{p.name}</Link>
            <p className="mt-1 text-white">{p.price === null ? "Price on request" : `${p.from ? "From " : ""}${formatPrice(Number(p.price))}`}</p>
            {(p.out || p.unverified) && <p className="mt-1 text-sm">{[p.out && "Out of stock", p.unverified && "Road-use approval not verified"].filter(Boolean).join(". ")}</p>}</div>
          <button type="button" aria-label={`Remove ${p.name}`} onClick={() => toggle(p.id)} className="btn btn-quiet size-11 shrink-0 !p-0"><X className="size-5" /></button>
        </li>))}</ul>
      <aside aria-label="Estimate" className="self-start lg:sticky lg:top-28">
        <h2 className="font-heading text-3xl font-bold uppercase">Your Estimate</h2>
        {sum.priced > 0 ? <p className="mt-4 font-heading text-5xl leading-none font-bold text-white">{sum.from && <span className="text-2xl">From </span>}{formatPrice(sum.total)}</p> : <p className="mt-4 text-lg text-white">Our team will price these parts for you.</p>}
        <p className="mt-3 text-sm leading-relaxed">{sum.priced > 0 && sum.asked > 0 && `For ${sum.priced} of ${items.length} parts. ${sum.asked} ${sum.asked === 1 ? "is" : "are"} priced on request. `}Fitting and shipping are not included. This is not an order.</p>
        <label className="label mt-6" htmlFor="wish-car">Your car</label><input id="wish-car" className="field" maxLength={80} placeholder="Brand, model, variant and year" value={car} onChange={(e) => setCar(e.target.value)} />
        <ContactButton ask={{ title: "Request a quotation", intro: `One message with all ${items.length === 1 ? "the details" : `${items.length} parts`}. WhatsApp fills it in for you.`, message: quoteMessage(items, car, siteUrl) }} className="btn btn-primary mt-4 min-h-14 w-full text-lg">Request a Quotation</ContactButton>
      </aside>
    </div>
    {more && ideas.length > 0 && <section aria-labelledby="ideas" className="mt-20 border-t border-carbon pt-12"><h2 id="ideas" className="h-section">More for Your {more.car.split(" ").at(-1)}.</h2><p className="mt-3 mb-8">Made for the same car as your saved parts. <Link href={more.href} className="text-electric underline underline-offset-4">See all parts for the {more.car}</Link></p><ProductGrid products={ideas} /></section>}
    </>
  );
}
