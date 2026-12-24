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

export function ProductCard({ product: p, priority, heading: H = "h3", sizes = "(min-width: 1280px) 300px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 72vw" }: { product: Card; priority?: boolean; heading?: "h2" | "h3"; sizes?: string }) {
  const out = p.stock_status === "out_of_stock";
  return (
    <article className="group relative flex h-full flex-col">
      <div className="aspect-square overflow-hidden bg-graphite">
        <Photo media={p.cover} alt={p.cover?.alt || p.name} priority={priority} sizes={sizes}
          className={`size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${out ? "opacity-60" : ""}`} />
      </div>
      <div className="flex flex-1 flex-col pt-4">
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
export function ProductGrid({ products, heading, priorityCount = 0, beside }: { products: Card[]; heading?: "h2" | "h3"; priorityCount?: number; /** Leaves room for a side panel. */ beside?: boolean }) {
  return <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3 ${beside ? "" : "xl:grid-cols-4"}`}>{products.map((p, i) => <ProductCard key={p.id} product={p} heading={heading} priority={i < priorityCount} sizes={beside ? "(min-width: 1024px) 300px, 46vw" : undefined} />)}</div>;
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
