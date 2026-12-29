import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import type { Collection } from "@/lib/data";

/** Every collection with its own photo, name and number of products, so all of them can be compared at a glance. */
export function CollectionCards({ list }: { list: Collection[] }) {
  return (
    <ul aria-label="Collections" className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{list.map((c, i) => (
      <li key={c.id}><Link href={`/collections/${c.slug}`} className="group block">
        <span className="block aspect-3/2 overflow-hidden bg-graphite lg:aspect-auto lg:h-[clamp(11rem,calc((100svh-32rem)/2),20rem)]">{c.media && <MediaImage media={c.media} alt="" priority={i < 3} sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />}</span>
        <div className="mt-3 flex items-start justify-between gap-4"><div className="min-w-0"><h2 className="font-heading text-2xl leading-tight font-semibold text-white transition-colors group-hover:text-electric">{c.name}</h2><p className="mt-1 text-base">{c.tagline}</p></div>
          <span className="mt-1 flex shrink-0 items-center gap-2 text-sm font-semibold text-electric">{c.product_ids.length} {c.product_ids.length === 1 ? "product" : "products"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span></div>
      </Link></li>))}</ul>
  );
}
