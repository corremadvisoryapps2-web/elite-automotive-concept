"use client";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ProductCard as Card } from "@/lib/types";
import { emit } from "@/lib/track";
import { ContactButton } from "./contact";
import { Photo, Price, ProductCard } from "./product-card";

export type CollectionItem = { card: Card; cars: { key: string; name: string }[] };
export type Look = "carbon" | "performance" | "black" | "interior" | "european" | "garage";

const Cost = ({ p }: { p: Card }) => (p.display_price === null ? <span className="font-semibold text-white">Price on request</span> : <Price price={Number(p.display_price)} sale={p.display_sale_price === null ? null : Number(p.display_sale_price)} from={p.price_is_from} />);
const Road = ({ p }: { p: Card }) => (p.unverified ? <span className="block text-sm">Road-use approval not verified</span> : null);
const Ask = ({ p, className }: { p: Card; className: string }) => <ContactButton product={{ id: p.id, name: p.name, slug: p.slug, outOfStock: p.stock_status === "out_of_stock" }} className={className}>Enquire<span className="sr-only"> about {p.name}</span></ContactButton>;

/** Shows the products the way that suits the collection, and narrows them to one car. */
export function CollectionProducts({ items, look, title }: { items: CollectionItem[]; look: Look; title: string }) {
  const [car, setCar] = useState("");
  const cars = [...new Map(items.flatMap((i) => i.cars).map((c) => [c.key, c.name])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const list = items.filter((i) => !car || i.card.is_universal || i.cars.some((c) => c.key === car)).map((i) => i.card);
  return (
    <section aria-labelledby="pieces" className="mx-auto max-w-[100rem] px-5 py-14 sm:px-8 lg:py-24">
      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:mb-14">
        <h2 id="pieces" className="h-section">{title}</h2>
        {cars.length > 0 && <div className="sm:w-72"><label htmlFor="collection-car" className="label">Show parts for</label><select id="collection-car" className="field" value={car} onChange={(e) => { setCar(e.target.value); emit("collection_car", { car: e.target.value }); }}><option value="">All cars</option>{cars.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>}
      </div>
      <p role="status" className="sr-only">{list.length} {list.length === 1 ? "product" : "products"}</p>
      {car && <p className="mb-8">Parts listed for the {cars.find(([k]) => k === car)?.[1]}, and universal parts. We confirm the fit before you order.</p>}
      {!list.length ? <p className="text-lg">Nothing in this collection is listed for that car. <ContactButton className="font-semibold text-electric underline underline-offset-4">Ask our team</ContactButton></p>
        : look === "carbon" ? (
          <ul className="space-y-14 lg:space-y-28">{list.map((p, i) => (
            <li key={p.id} className={`group relative grid items-center gap-6 lg:grid-cols-12 lg:gap-12 ${i > 3 ? "!mt-8 grid-cols-[8.5rem_1fr] gap-x-5 lg:!mt-14" : ""}`}>
              <div className={`overflow-hidden bg-graphite ${i > 3 ? "aspect-square lg:col-span-3" : "aspect-4/5 sm:aspect-square lg:col-span-6 lg:aspect-5/4"} ${i % 2 && i < 4 ? "lg:order-2" : ""}`}><Photo media={p.cover} alt={p.name} sizes={i > 3 ? "(min-width: 1024px) 25vw, 100vw" : "(min-width: 1024px) 50vw, 100vw"} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /></div>
              <div className={i > 3 ? "lg:col-span-8" : "lg:col-span-5"}><h3 className={`font-heading leading-[0.95] font-bold uppercase ${i > 3 ? "text-2xl lg:text-4xl" : "text-4xl lg:text-6xl"}`}><Link href={`/products/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-electric">{p.name}</Link></h3><p className={`mt-4 max-w-md leading-relaxed ${i > 3 ? "max-lg:hidden" : ""}`}>{p.short_description}</p>{p.material && <p className="mt-3 text-white">{p.material}</p>}<p className="mt-4 text-lg"><Cost p={p} /></p><Road p={p} /><Ask p={p} className="btn btn-enquire relative z-10 mt-5" /></div>
            </li>))}</ul>
        ) : look === "performance" ? (
          <ul className="border-t border-carbon">{list.map((p) => (
            <li key={p.id} className="group relative grid grid-cols-[6.5rem_1fr] items-center gap-x-5 gap-y-3 border-b border-carbon py-5 transition-colors sm:grid-cols-[11rem_1fr_auto] sm:gap-x-10 hover:bg-graphite">
              <div className="aspect-square overflow-hidden bg-graphite"><Photo media={p.cover} alt="" sizes="(min-width: 640px) 11rem, 7rem" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
              <div className="min-w-0"><h3 className="font-heading text-2xl leading-none font-bold uppercase sm:text-4xl"><Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link></h3><p className="mt-2 hidden max-w-xl sm:block">{p.short_description}</p><p className="mt-2 sm:hidden"><Cost p={p} /></p><Road p={p} /></div>
              <div className="col-span-2 flex items-center justify-between gap-6 sm:col-span-1 sm:flex-col sm:items-end"><p className="hidden sm:block"><Cost p={p} /></p><Ask p={p} className="btn btn-enquire relative z-10 w-full sm:w-auto" /></div>
            </li>))}</ul>
        ) : look === "garage" ? (
          <ul className="grid grid-flow-dense grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">{list.map((p, i) => { const big = i % 7 === 0 || i % 7 === 4; return (
            <li key={p.id} className={`group relative overflow-hidden bg-graphite ${big ? "col-span-2 row-span-2 aspect-square" : "aspect-3/4 lg:aspect-square"}`}><Photo media={p.cover} alt={p.name} sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-midnight via-midnight/85 to-transparent p-4 pt-16 lg:p-5"><h3 className={`font-heading leading-[0.95] font-bold uppercase ${big ? "text-3xl lg:text-5xl" : "text-lg lg:text-2xl"}`}><Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link></h3><p className="mt-2 text-sm"><Cost p={p} /></p><Road p={p} /></div><ArrowUpRight className="absolute top-3 right-3 size-6 text-white opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" /></li>); })}</ul>
        ) : (
          <ul className={look === "black" ? "grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-20" : look === "interior" ? "grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-12 lg:gap-y-20" : "grid grid-cols-2 border-t border-l border-carbon lg:grid-cols-4"}>{list.map((p, i) => (
            <li key={p.id} className={look === "interior" ? ["lg:col-span-7", "lg:col-span-5 lg:pt-40", "lg:col-span-4", "lg:col-span-4 lg:pt-16", "lg:col-span-4"][i % 5] : look === "european" ? "border-r border-b border-carbon p-3 sm:p-6" : ""}><ProductCard product={p} sizes="(min-width: 1024px) 33vw, 50vw" /></li>))}</ul>
        )}
    </section>
  );
}
