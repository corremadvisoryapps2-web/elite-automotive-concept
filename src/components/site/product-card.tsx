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

export function ProductCard({ product: p, priority, heading: H = "h3" }: { product: Card; priority?: boolean; heading?: "h2" | "h3" }) {
  const out = p.stock_status === "out_of_stock";
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-colors hover:border-metallic">
      <div className="relative aspect-square overflow-hidden bg-midnight">
        <Photo media={p.cover} alt={p.cover?.alt || p.name} priority={priority} sizes="(min-width: 1280px) 300px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
          className={`size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${out ? "opacity-60" : ""}`} />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 text-xs font-semibold">
          {p.is_new_arrival && <span className="rounded-sm bg-electric px-2 py-1 text-midnight">New Arrival</span>}
          {p.is_featured && !p.is_new_arrival && <span className="rounded-sm bg-metallic px-2 py-1 text-white">Featured</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm">{p.categoryName}</p>
        <H className="mt-1 font-heading text-xl leading-tight font-semibold">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link>
        </H>
        {p.rating_count > 0 && <p className="mt-1.5 flex items-center gap-1.5 text-sm"><Stars rating={p.rating_avg} />{Number(p.rating_avg).toFixed(1)} ({p.rating_count})</p>}
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed">{p.short_description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <StockBadge status={p.stock_status} />
          {p.display_price !== null && <span className="font-heading text-lg font-bold text-white">{formatPrice(Number(p.display_price))}</span>}
        </div>
        <div className="relative z-10 mt-4 grid grid-cols-2 gap-2">
          <Link href={`/products/${p.slug}`} className="btn btn-outline px-2" aria-label={`View details of ${p.name}`}>View Details</Link>
          <ContactButton product={{ id: p.id, name: p.name, slug: p.slug, outOfStock: out }} className="btn btn-primary px-2" />
        </div>
      </div>
    </article>
  );
}
export function ProductGrid({ products, heading, priorityCount = 0 }: { products: Card[]; heading?: "h2" | "h3"; priorityCount?: number }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((p, i) => <ProductCard key={p.id} product={p} heading={heading} priority={i < priorityCount} />)}</div>;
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
