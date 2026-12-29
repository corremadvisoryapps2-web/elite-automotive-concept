"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MediaImage } from "@/components/ui/media-image";
import type { Collection } from "@/lib/data";

/** The collections as large words. On computers the photo changes with the word under the mouse; on phones every photo shows. */
export function CollectionIndex({ list, heading: H = "h3", swipe }: { list: Collection[]; heading?: "h2" | "h3"; /** One row to swipe on phones, for a page with more to see. */ swipe?: boolean }) {
  const [at, setAt] = useState(0);
  return (
    <div className="grid lg:min-h-0 lg:flex-1 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <ul tabIndex={swipe ? 0 : undefined} aria-label="Collections" className={`flex lg:mx-0 lg:flex-col lg:justify-between lg:gap-0 lg:overflow-visible lg:p-0 ${swipe ? "-mx-5 snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:-mx-8 sm:px-8" : "flex-col gap-10"}`}>{list.map((c, i) => (
        <li key={c.id} className={`${swipe ? "w-[74vw] max-w-96 shrink-0 snap-center lg:w-auto lg:max-w-none" : ""} lg:border-t lg:border-carbon lg:last:border-b`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)}>
          <Link href={`/collections/${c.slug}`} className="group block lg:flex lg:items-center lg:justify-between lg:gap-6 lg:py-[clamp(.3rem,1.2svh,1.1rem)]">
            {c.media && <span className={`mb-4 block overflow-hidden bg-graphite lg:hidden ${swipe || i % 3 === 0 ? "aspect-4/5" : "aspect-4/3"}`}><MediaImage media={c.media} alt="" sizes="100vw" className="size-full object-cover" /></span>}
            <span className={`min-w-0 ${swipe ? "lg:flex lg:flex-1 lg:items-baseline lg:justify-between lg:gap-x-5" : ""}`}><H className={`font-heading text-4xl leading-[0.92] font-bold uppercase transition-colors ${swipe ? "lg:text-[clamp(1.7rem,min(2.6vw,5.4svh),2.7rem)]" : "lg:text-[clamp(1.9rem,min(3.5vw,6svh),3.75rem)]"} ${i === at ? "lg:text-electric" : ""}`}>{c.name}</H><span className={`mt-2 block text-base lg:mt-1 lg:text-sm ${swipe ? "lg:hidden lg:whitespace-nowrap xl:block" : "xl:text-base"}`}>{c.tagline}</span></span>
            <ArrowRight className={`hidden size-7 shrink-0 text-electric transition-all lg:block ${i === at ? "" : "-translate-x-4 opacity-0"}`} aria-hidden="true" />
          </Link>
        </li>))}</ul>
      <div aria-hidden="true" className="relative hidden min-h-0 overflow-hidden bg-graphite lg:block">{list.map((c, i) => c.media && <MediaImage key={c.id} media={c.media} alt="" sizes="(min-width: 1024px) 42vw, 1px" className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${i === at ? "opacity-100" : "opacity-0"}`} />)}</div>
    </div>
  );
}
