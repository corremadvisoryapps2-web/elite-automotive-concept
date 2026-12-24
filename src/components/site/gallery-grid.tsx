"use client";
import { useState } from "react";
import { Compare } from "@/components/home/compare";
import { MediaImage } from "@/components/ui/media-image";
import type { GalleryItem } from "@/lib/data";
import { Lightbox } from "./lightbox";
import { VideoPlayer } from "./video";

const SIZES = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";
function BeforeAfter({ item }: { item: GalleryItem }) {
  return <Compare label={item.title} before={<MediaImage media={item.before!} sizes={SIZES} alt={`Before: ${item.title || item.before!.alt}`} className="size-full object-cover" />} after={<MediaImage media={item.media} sizes={SIZES} alt={`After: ${item.title || item.media.alt}`} className="size-full object-cover" />} />;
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
              <button type="button" onClick={() => setOpen(photos.indexOf(item))} aria-label={`Open photo: ${item.title || item.media.alt || "gallery photo"}`} className="group block aspect-4/3 w-full overflow-hidden bg-midnight">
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
