"use client";
import { MoveHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { MediaImage } from "@/components/ui/media-image";
import type { Media } from "@/lib/types";

/** Two pictures on top of each other with a divider to drag. Works with a mouse, a finger and the arrow keys. */
export function CompareFrame({ before, after, className }: { before: ReactNode; after: ReactNode; className: string }) {
  const [at, setAt] = useState(50);
  return (
    <div className={`overflow-hidden bg-graphite has-focus-visible:outline-2 has-focus-visible:outline-electric ${className}`}>
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0 bg-graphite" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>{before}</div>
      <span className="absolute bottom-4 left-4 bg-midnight/85 px-3 py-1.5 font-semibold text-white">Before</span><span className="absolute right-4 bottom-4 bg-midnight/85 px-3 py-1.5 font-semibold text-white">After</span>
      <div aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${at}%` }}><span className="absolute top-1/2 left-1/2 grid size-12 -translate-1/2 place-items-center rounded-full bg-white text-midnight"><MoveHorizontal className="size-6" /></span></div>
      <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Compare before and after" aria-valuetext={`${at}% before`} className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}

/** Before and after photos chosen in the admin panel. */
export function Compare({ before, after }: { before: Media; after: Media }) {
  const photo = (m: Media, alt: string) => <MediaImage media={m} alt={m.alt || alt} sizes="100vw" className="size-full object-cover" />;
  return <CompareFrame className="relative aspect-4/3 w-full lg:aspect-21/9" before={photo(before, "The car before the upgrade")} after={photo(after, "The car after the upgrade")} />;
}
