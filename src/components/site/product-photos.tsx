"use client";
import { Maximize2 } from "lucide-react";
import { useRef, useState } from "react";
import { MediaImage } from "@/components/ui/media-image";
import type { Media } from "@/lib/types";
import { Lightbox } from "./lightbox";
import { Photo } from "./product-card";

/** Main photo with thumbnails. Swipe on touch screens; hover magnifies on desktop; tapping opens the full-screen viewer. */
export function ProductPhotos({ photos, name }: { photos: Media[]; name: string }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<string | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null), swiped = useRef(false);
  if (!photos.length) return <Photo media={null} alt={name} sizes="100vw" className="aspect-square w-full rounded" />;
  const photo = photos[Math.min(at, photos.length - 1)];
  return (
    <div className="lg:mx-auto lg:max-w-[max(24rem,calc(100svh-14rem))]">
      <div className="relative">
      <button type="button" onClick={() => { if (!swiped.current) setOpen(true); }} aria-label="Open full-screen photos" className="relative block touch-pan-y touch-pinch-zoom aspect-square w-full cursor-zoom-in overflow-hidden rounded border border-carbon bg-midnight"
        onTouchStart={(e) => { swiped.current = false; touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }}
        onTouchEnd={(e) => {
          const from = touch.current; touch.current = null;
          if (!from || photos.length < 2) return;
          const x = e.changedTouches[0].clientX - from.x, y = e.changedTouches[0].clientY - from.y;
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) { swiped.current = true; setAt((at + (x < 0 ? 1 : -1) + photos.length) % photos.length); }
        }}
        onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }} onPointerLeave={() => setOrigin(null)}>
        <MediaImage key={photo.id} media={photo} priority alt={photo.alt || name} sizes={origin ? "1600px" : "(min-width: 1024px) 55vw, 100vw"} className="size-full object-cover" />
        {origin && <span aria-hidden="true" className="absolute inset-0 overflow-hidden"><span className="block size-full" style={{ transform: "scale(2)", transformOrigin: origin }}><MediaImage media={photo} alt="" sizes="1600px" className="size-full object-cover" /></span></span>}
        <span className="absolute right-3 bottom-3 grid size-11 place-items-center rounded bg-midnight/80 text-white"><Maximize2 className="size-5" aria-hidden="true" /></span>
      </button>
      {photos.length > 1 && <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 rounded bg-midnight/80 px-2.5 py-1 text-sm font-medium text-white tabular-nums lg:hidden">{Math.min(at, photos.length - 1) + 1} / {photos.length}</span>}
      </div>
      {photos.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto p-1" aria-label="Product photos">
          {photos.map((p, i) => <li key={p.id} className="shrink-0"><button type="button" onClick={() => setAt(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === at} className={`block aspect-square w-20 overflow-hidden rounded border-2 sm:w-24 ${i === at ? "border-electric" : "border-transparent opacity-70 hover:opacity-100"}`}><MediaImage media={p} alt="" sizes="96px" className="size-full object-cover" /></button></li>)}
        </ul>
      )}
      {open && <Lightbox images={photos.map((m) => ({ media: m, caption: name }))} index={at} onIndex={setAt} onClose={() => setOpen(false)} />}
    </div>
  );
}
