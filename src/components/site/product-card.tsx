import { CarFront } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import { Stars } from "@/components/ui/stars";
import { formatPrice, percentOff } from "@/lib/format";
import { thumbUrl } from "@/lib/media";
import { STOCK_LABEL, type Media, type ProductCard as Card, type StockStatus } from "@/lib/types";
import { ContactButton } from "./contact";
import { SaveButton } from "./save-button";

const DOT: Record<StockStatus, string> = { in_stock: "bg-in-stock", limited_stock: "bg-limited", out_of_stock: "bg-out-stock" };
export function StockBadge({ status, className = "" }: { status: StockStatus; className?: string }) {
  return <span className={`inline-flex items-center gap-1.5 text-sm font-medium text-white ${className}`}><span className={`size-2 rounded-full ${DOT[status]}`} aria-hidden="true" />{STOCK_LABEL[status]}</span>;
}

/** The price customers pay, with the actual price crossed out when there is a discount. */
export function Price({ price, sale, large, from }: { price: number; sale: number | null; large?: boolean; /** The final price depends on the car. */ from?: boolean }) {
  const size = large ? "text-3xl" : "text-xl";
  const start = from && <span className={`font-sans font-medium ${large ? "text-base" : "text-sm"}`}>From </span>;
  if (sale === null) return <span className={`font-heading font-bold text-white ${size}`}>{start}{formatPrice(price)}</span>;
  return <span className="inline-flex flex-wrap items-baseline gap-x-2"><span className={`font-heading font-bold text-white ${size}`}><span className="sr-only">Discounted price: </span>{start}{formatPrice(sale)}</span><s className={large ? "text-lg" : "text-sm"}><span className="sr-only">Actual price: </span>{formatPrice(price)}</s></span>;
}
export function DiscountTag({ price, sale, className = "" }: { price: number | null; sale: number | null; className?: string }) {
  const off = price && sale ? percentOff(price, sale) : 0;
  return off > 0 ? <span className={`bg-racing px-2 py-1 font-heading text-base leading-none font-semibold text-[#fff] ${className}`}>{off}% OFF</span> : null;
}

export function Photo({ media, sizes, alt, className = "", priority }: { media: Media | null; sizes: string; alt: string; className?: string; priority?: boolean }) {
  if (media && thumbUrl(media)) return <MediaImage media={media} sizes={sizes} alt={alt} className={className} priority={priority} />;
  return <div className={`grid place-items-center bg-carbon ${className}`} role="img" aria-label={`${alt}: photo coming soon`}><CarFront className="size-12 text-edge" strokeWidth={1.25} aria-hidden="true" /></div>;
}

export function ProductCard({ product: p, compact, priority, heading: H = "h3", sizes = "(min-width: 1280px) 300px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 72vw" }: { product: Card; /** Leaves out the material, so a row of five fits one screen. */ compact?: boolean; priority?: boolean; heading?: "h2" | "h3"; sizes?: string }) {
  const out = p.stock_status === "out_of_stock", price = p.display_price === null ? null : Number(p.display_price), sale = p.display_sale_price === null ? null : Number(p.display_sale_price);
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-square overflow-hidden bg-graphite">
        <Photo media={p.cover} alt={p.cover?.alt || p.name} priority={priority} sizes={sizes}
          className={`size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${out ? "opacity-60" : ""}`} />
        <DiscountTag price={price} sale={sale} className="absolute top-0 left-0 z-1" />
        <SaveButton id={p.id} name={p.name} className="absolute top-0 right-0 z-10 grid size-11 place-items-center bg-[#050505bf] text-[#fff] hover:text-[#00aeef]" />
        {/* Not downloaded on touch screens, where it could never be seen. */}
        {p.second && !out && <div className="absolute inset-0 hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 [@media(hover:hover)]:block"><MediaImage media={p.second} alt="" sizes={sizes} className="size-full object-cover" /></div>}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <H className="font-heading text-xl leading-[1.05] font-semibold sm:text-2xl">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-electric">{p.name}</Link>
        </H>
        {p.rating_count > 0 && <p className="mt-2 flex items-center gap-1.5 text-sm"><Stars rating={p.rating_avg} />{Number(p.rating_avg).toFixed(1)} ({p.rating_count})</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-3">
          {p.material && !compact && <span className="w-full text-sm">{p.material}</span>}
          <span className="w-full">{price !== null ? <Price price={price} sale={sale} from={p.price_is_from} /> : <span className="font-semibold text-white">Price on request</span>}</span>
          <StockBadge status={p.stock_status} />
          {p.is_universal && <span className="text-sm">Universal fit</span>}
          {p.unverified && <span className="w-full text-sm">Road-use approval not verified</span>}
        </div>
        <ContactButton product={{ id: p.id, name: p.name, slug: p.slug, outOfStock: out }} className="btn btn-enquire relative z-10 mt-4 w-full">Enquire</ContactButton>
      </div>
    </article>
  );
}
export function ProductGrid({ products, heading, priorityCount = 0, beside, row }: { products: Card[]; heading?: "h2" | "h3"; priorityCount?: number; /** Leaves room for a side panel. */ beside?: boolean; /** Five products: the first one large on phones, all in one row on computers. */ row?: boolean }) {
  return <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 ${row ? "lg:grid-cols-4 xl:grid-cols-5 lg:max-xl:*:last:hidden" : `lg:grid-cols-3 ${beside ? "" : "xl:grid-cols-4"}`}`}>{products.map((p, i) => row && i === 0
    ? <div key={p.id} className="col-span-2 lg:col-span-1"><ProductCard product={p} heading={heading} compact sizes="(min-width: 1024px) 25vw, 92vw" /></div>
    : <ProductCard key={p.id} product={p} compact={row} heading={heading} priority={i < priorityCount} sizes={beside ? "(min-width: 1024px) 300px, 46vw" : undefined} />)}</div>;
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
