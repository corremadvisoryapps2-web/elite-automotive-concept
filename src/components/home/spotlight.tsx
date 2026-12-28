"use client";
import Link from "next/link";
import { useState } from "react";
import { ContactButton } from "@/components/site/contact";
import { StockBadge } from "@/components/site/product-card";
import { MediaImage } from "@/components/ui/media-image";
import { emit } from "@/lib/track";
import type { Media, SpotPoint, StockStatus } from "@/lib/types";

export type SpotlightProduct = { tab: string; id: string; name: string; slug: string; text: string; stock: StockStatus; photos: Media[]; points: SpotPoint[] };

/** One product at a time, large, with its details marked on the photo. The products and markers are set in the admin panel. */
export function Spotlight({ products }: { products: SpotlightProduct[] }) {
  const [at, setAt] = useState(0);
  const [point, setPoint] = useState(0);
  const p = products[at], chosen = p.points[point] as SpotPoint | undefined;
  const n = Math.min(chosen?.photo ?? 1, p.photos.length), photo = p.photos[n - 1];
  const open = (i: number) => { setAt(i); setPoint(0); emit("spotlight", { product: products[i].slug }); };
  return (
    <div className="lg:grid lg:min-h-(--free) lg:grid-cols-[auto_minmax(0,1fr)]">
      <div className="relative overflow-hidden bg-graphite lg:w-[min(56vw,calc(var(--free)*var(--shape)))] lg:self-center" style={{ aspectRatio: "var(--shape)", "--shape": (photo.width ?? 1) / (photo.height ?? 1) } as React.CSSProperties}>
        <MediaImage key={photo.id} media={photo} alt={photo.alt || p.name} sizes="(min-width: 1024px) 56vw, 100vw" className="size-full animate-[fade_.5s_ease-out] object-cover" />
        {p.points.map((x, i) => x.photo === n && (
          <button key={x.label} type="button" aria-label={x.label} aria-pressed={i === point} onClick={() => setPoint(i)} style={{ left: `${x.x}%`, top: `${x.y}%` }} className="group absolute grid size-11 -translate-1/2 place-items-center">
            <span className={`block rounded-full border-2 border-[#fff] shadow-[0_0_0_1px_#0505058c] transition-all duration-200 ${i === point ? "size-6 bg-[#00b4e6]" : "size-4 bg-[#050505b3] group-hover:size-6"}`} />
          </button>
        ))}
      </div>
      <div className="flex flex-col px-5 pt-6 pb-10 sm:px-8 lg:justify-center lg:px-14 lg:py-6">
        {products.length > 1 && (
          <div role="group" aria-label="Spotlight products" className="swipe mb-7 !gap-x-6 sm:mx-0 sm:flex-wrap sm:px-0 lg:mb-[min(4svh,3rem)]">
            {products.map((x, i) => <button key={x.id} type="button" aria-pressed={i === at} onClick={() => open(i)} className={`min-h-11 border-b-[3px] whitespace-nowrap font-heading text-xl font-semibold uppercase transition-colors ${i === at ? "border-racing text-white" : "border-transparent text-silver hover:text-white"}`}>{x.tab}</button>)}
          </div>
        )}
        <h2 id="spotlight" className="h-display lg:!text-[clamp(2.5rem,min(4.9vw,8.5svh),5.25rem)]">{p.name}</h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed lg:mt-4 lg:text-base 2xl:text-lg">{p.text}</p>
        {p.points.length > 0 && (
          <ul className="mt-6 grid grid-cols-2 lg:mt-4 border-t border-carbon" aria-label="Details to look at">
            {p.points.map((x, i) => (
              <li key={x.label} className="border-b border-carbon odd:pr-3">
                <button type="button" aria-pressed={i === point} onClick={() => setPoint(i)} className={`flex min-h-12 w-full items-center gap-2.5 py-2 text-left font-semibold transition-colors ${i === point ? "text-electric" : "text-white hover:text-electric"}`}><span className={`size-2.5 shrink-0 rounded-full ${i === point ? "bg-electric" : "border border-edge"}`} aria-hidden="true" />{x.label}</button>
              </li>
            ))}
          </ul>
        )}
        <StockBadge status={p.stock} className="mt-6 lg:mt-4" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:flex lg:mt-4">
          <ContactButton product={{ id: p.id, name: p.name, slug: p.slug, outOfStock: p.stock === "out_of_stock" }} className="btn btn-primary min-h-14 !px-3 sm:!px-8 text-base">Enquire</ContactButton>
          <Link href={`/products/${p.slug}`} className="btn btn-enquire min-h-14 !px-3 sm:!px-8 text-base">View Details</Link>
        </div>
      </div>
    </div>
  );
}
