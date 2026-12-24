import { Star } from "lucide-react";

export function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <span className="relative inline-flex shrink-0" role="img" aria-label={`Rated ${rating} out of 5`}>
      <span className="flex text-edge">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`shrink-0 ${className}`} aria-hidden="true" />)}</span>
      <span className="absolute inset-0 flex overflow-hidden text-star" style={{ width: `${(rating / 5) * 100}%` }}>
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`shrink-0 fill-current ${className}`} aria-hidden="true" />)}
      </span>
    </span>
  );
}
