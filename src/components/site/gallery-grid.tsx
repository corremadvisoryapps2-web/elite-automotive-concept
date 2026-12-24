"use client";
import { MoveHorizontal } from "lucide-react";
import { useState } from "react";
import { MediaImage } from "@/components/ui/media-image";
import type { GalleryItem } from "@/lib/data";
import { Lightbox } from "./lightbox";
import { VideoPlayer } from "./video";

function BeforeAfter({ item }: { item: GalleryItem }) {
  const [at, setAt] = useState(50);
  const sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";
  return (
    <div className="relative aspect-4/3 overflow-hidden rounded bg-midnight">
      <MediaImage media={item.media} sizes={sizes} alt={`After: ${item.title || item.media.alt}`} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}><MediaImage media={item.before!} sizes={sizes} alt={`Before: ${item.title || item.before!.alt}`} className="size-full object-cover" /></div>
      <span className="absolute top-3 left-3 rounded-sm bg-midnight px-2 py-1 text-xs font-semibold text-white">Before</span>
      <span className="absolute top-3 right-3 rounded-sm bg-electric px-2 py-1 text-xs font-semibold text-midnight">After</span>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${at}%` }}><span className="absolute top-1/2 left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full bg-white text-midnight"><MoveHorizontal className="size-5" aria-hidden="true" /></span></div>
      <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label={`Compare before and after: ${item.title}`} className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}

export function GalleryGrid({ items, categories = [] }: { items: GalleryItem[]; categories?: { id: string; name: string }[] }) {
  const [tab, setTab] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const used = categories.filter((c) => items.some((i) => i.category_id === c.id));
  const shown = tab ? items.filter((i) => i.category_id === tab) : items;
  const photos = shown.filter((i) => i.media.kind === "image" && !i.before);
  return (
    <>
      {used.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
          {[{ id: "", name: "All" }, ...used].map((c) => <button key={c.id} type="button" aria-pressed={tab === c.id} onClick={() => setTab(c.id)} className={`btn ${tab === c.id ? "btn-primary" : "btn-outline"}`}>{c.name}</button>)}
        </div>
      )}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((item) => (
          <li key={item.id}>
            {item.before ? <BeforeAfter item={item} /> : item.media.kind === "image" ? (
              <button type="button" onClick={() => setOpen(photos.indexOf(item))} aria-label={`Open photo: ${item.title || item.media.alt || "gallery photo"}`} className="group block aspect-4/3 w-full overflow-hidden rounded bg-midnight">
                <MediaImage media={item.media} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              </button>
            ) : <VideoPlayer media={item.media} title={item.title || item.media.title} className="aspect-4/3" />}
            {(item.title || item.description) && (
              <div className="pt-3">
                {item.title && <p className="font-heading text-xl leading-tight font-semibold text-white">{item.title}</p>}
                {item.description && <p className="mt-1 text-sm leading-relaxed">{item.description}</p>}
              </div>
            )}
          </li>
        ))}
      </ul>
      {open !== null && photos[open] && <Lightbox images={photos.map((p) => ({ media: p.media, caption: p.title }))} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
