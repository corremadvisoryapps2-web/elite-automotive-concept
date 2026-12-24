import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { Stars } from "@/components/ui/stars";
import { formatDate } from "@/lib/format";
import { fileUrl } from "@/lib/media";
import type { PublicReview } from "@/lib/types";

export function ReviewItem({ review: r, lead }: { review: PublicReview; lead?: boolean }) {
  return (
    <article className={`flex flex-col border-t py-7 ${lead ? "border-white" : "border-carbon"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><Stars rating={r.rating} /><time dateTime={r.created_at} className="text-sm">{formatDate(r.created_at)}</time></div>
      <h3 className={`mt-4 font-heading font-semibold ${lead ? "text-4xl leading-none sm:text-5xl" : "text-2xl leading-tight"}`}>{r.title}</h3>
      <p className="mt-3 leading-relaxed break-words whitespace-pre-line">{r.body}</p>
      {r.photos.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {[...r.photos].map((p) => (
             
            <li key={p.id}><a href={fileUrl(p.path)} target="_blank" rel="noopener"><img src={fileUrl(p.path)} width={p.width} height={p.height} alt={`Photo from ${r.customer_name}`} loading="lazy" className="size-20 rounded object-cover" /></a></li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-4 text-sm">
        <p className="font-semibold text-white">{r.customer_name}</p>
        {r.vehicle && <p>{r.vehicle}</p>}
        {r.is_verified_purchase && <p className="mt-1 flex items-center gap-1 text-in-stock"><BadgeCheck className="size-4" aria-hidden="true" />Verified Purchase</p>}
        {r.product && <p className="mt-1">On <Link href={`/products/${r.product.slug}`} className="text-electric underline underline-offset-4">{r.product.name}</Link></p>}
      </div>
      {r.admin_response && (
        <div className="mt-4 rounded bg-carbon p-4 text-sm leading-relaxed"><p className="font-semibold text-white">Reply from Elite Automotive Concepts</p><p className="mt-1 whitespace-pre-line">{r.admin_response}</p></div>
      )}
    </article>
  );
}
