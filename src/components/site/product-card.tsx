import { CarFront } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import { Stars } from "@/components/ui/stars";
import { formatPrice } from "@/lib/format";
import { thumbUrl } from "@/lib/media";
import { STOCK_LABEL, type Media, type ProductCard as Card, type StockStatus } from "@/lib/types";
import { ContactButton } from "./contact";

const DOT: Record<StockStatus, string> = { in_stock: "bg-in-stock", limited_stock: "bg-limited", out_of_stock: "bg-out-stock" };
export function StockBadge({ status, className = "" }: { status: StockStatus; className?: string }) {
  return <span className={`inline-flex items-center gap-1.5 text-sm font-medium text-white ${className}`}><span className={`size-2 rounded-full ${DOT[status]}`} aria-hidden="true" />{STOCK_LABEL[status]}</span>;
}

export function Photo({ media, sizes, alt, className = "", priority }: { media: Media | null; sizes: string; alt: string; className?: string; priority?: boolean }) {
  if (media && thumbUrl(media)) return <MediaImage media={media} sizes={sizes} alt={alt} className={className} priority={priority} />;
  return <div className={`grid place-items-center bg-carbon ${className}`} role="img" aria-label={`${alt}: photo coming soon`}><CarFront className="size-12 text-edge" strokeWidth={1.25} aria-hidden="true" /></div>;
}

export function ProductCard({ product: p, priority, heading: H = "h3", fill, sizes = "(min-width: 1280px) 300px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 72vw" }: { product: Card; priority?: boolean; heading?: "h2" | "h3"; /** The photo takes all the height that is left. */ fill?: boolean; sizes?: string }) {
  const out = p.stock_status === "out_of_stock";
  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative aspect-square overflow-hidden bg-graphite ${fill ? "lg:aspect-auto lg:min-h-0 lg:flex-1" : ""}`}>
        <Photo media={p.cover} alt={p.cover?.alt || p.name} priority={priority} sizes={sizes}
          className={`${fill ? "lg:absolute lg:inset-0 " : ""}size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${out ? "opacity-60" : ""}`} />
        {/* Not downloaded on touch screens, where it could never be seen. */}
        {p.second && !out && <div className="absolute inset-0 hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 [@media(hover:hover)]:block"><MediaImage media={p.second} alt="" sizes={sizes} className="size-full object-cover" /></div>}
      </div>
      <div className={`flex flex-col pt-4 ${fill ? "lg:flex-none" : "flex-1"}`}>
        <H className="font-heading text-xl leading-[1.05] font-semibold sm:text-2xl">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-electric">{p.name}</Link>
        </H>
        {p.rating_count > 0 && <p className="mt-2 flex items-center gap-1.5 text-sm"><Stars rating={p.rating_avg} />{Number(p.rating_avg).toFixed(1)} ({p.rating_count})</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-3">
          <StockBadge status={p.stock_status} />
          {p.display_price !== null && <span className="font-heading text-xl font-bold text-white">{formatPrice(Number(p.display_price))}</span>}
        </div>
        <ContactButton product={{ id: p.id, name: p.name, slug: p.slug, outOfStock: out }} className="btn btn-enquire relative z-10 mt-4 w-full">Enquire</ContactButton>
      </div>
    </article>
  );
}
export function ProductGrid({ products, heading, priorityCount = 0, beside, lead }: { products: Card[]; heading?: "h2" | "h3"; priorityCount?: number; /** Leaves room for a side panel. */ beside?: boolean; /** Shows the first product twice as large. */ lead?: boolean }) {
  return <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 ${lead ? "lg:grid-cols-4" : `lg:grid-cols-3 ${beside ? "" : "xl:grid-cols-4"}`}`}>{products.map((p, i) => lead && i === 0
    ? <div key={p.id} className="col-span-2 row-span-2"><ProductCard product={p} heading={heading} sizes="(min-width: 1024px) 50vw, 92vw" fill /></div>
    : <ProductCard key={p.id} product={p} heading={heading} priority={i < priorityCount} sizes={beside ? "(min-width: 1024px) 300px, 46vw" : undefined} />)}</div>;
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="chevron mb-6" aria-hidden="true" />
      <p className="font-heading text-2xl font-bold text-white">{title}</p>
      <div className="mt-2 max-w-md space-y-5">{children}</div>
    </div>
  );
}
