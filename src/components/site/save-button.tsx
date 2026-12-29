"use client";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useWishlist } from "@/lib/wishlist";

/** Adds a product to the wishlist on this device. */
export function SaveButton({ id, name, label, className = "" }: { id: string; name: string; /** Shows words next to the heart. */ label?: boolean; className?: string }) {
  const { ids, toggle } = useWishlist(), on = ids.includes(id);
  return <button type="button" aria-pressed={on} aria-label={label ? undefined : `Save ${name} to wishlist`} onClick={() => toggle(id)} className={className}><Heart className={`size-5 ${on ? "fill-electric text-electric" : ""}`} aria-hidden="true" />{label && (on ? "Saved to Wishlist" : "Save to Wishlist")}</button>;
}
export function WishlistLink({ className = "" }: { className?: string }) {
  const n = useWishlist().ids.length;
  return <Link href="/wishlist" prefetch={false} aria-label={n ? `Wishlist, ${n} saved` : "Wishlist"} className={`relative ${className}`}><Heart className="size-5.5" aria-hidden="true" />{n > 0 && <span aria-hidden="true" className="absolute top-0.5 right-0 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-electric px-1 text-xs leading-none font-semibold text-midnight">{n}</span>}</Link>;
}
