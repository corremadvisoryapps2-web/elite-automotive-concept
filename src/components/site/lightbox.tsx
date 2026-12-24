"use client";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { imageSrcSet, imageUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

export type LightboxImage = { media: Media; caption: string };

/** Full-screen photo viewer: arrow keys, swipe, and tap to zoom. */
export function Lightbox({ images, index, onIndex, onClose }: { images: LightboxImage[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(false);
  const startX = useRef<number | null>(null);
  const go = (d: number) => { setZoom(false); onIndex((index + d + images.length) % images.length); };
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  useEffect(() => {
    const s = scroller.current;
    if (zoom && s) s.scrollTo((s.scrollWidth - s.clientWidth) / 2, (s.scrollHeight - s.clientHeight) / 2);
  }, [zoom]);
  const { media, caption } = images[index];
  const many = images.length > 1;
  return (
    <dialog ref={ref} onClose={onClose} aria-label="Photo viewer" className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-midnight text-white"
      onKeyDown={(e) => { if (many && e.key === "ArrowRight") go(1); if (many && e.key === "ArrowLeft") go(-1); }}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-2">
          <p className="truncate text-sm" aria-live="polite">{many && `${index + 1} of ${images.length}`}{many && caption && ": "}{caption}</p>
          <div className="flex shrink-0">
            <button type="button" className="btn btn-quiet size-11 !p-0" onClick={() => setZoom(!zoom)} aria-label={zoom ? "Zoom out" : "Zoom in"}>{zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}</button>
            <button type="button" className="btn btn-quiet size-11 !p-0" onClick={() => ref.current?.close()} aria-label="Close photo viewer"><X className="size-6" /></button>
          </div>
        </div>
        <div className="relative min-h-0 flex-1">
          <div ref={scroller} className={`size-full ${zoom ? "overflow-auto" : "overflow-hidden"}`}
            onPointerDown={(e) => { startX.current = zoom ? null : e.clientX; }}
            onPointerUp={(e) => { if (startX.current === null || !many) return; const d = e.clientX - startX.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }}>
            <img key={media.id} src={imageUrl(media, 1600)} srcSet={imageSrcSet(media)} sizes={zoom ? "200vw" : "100vw"} alt={media.alt || caption} draggable={false} onDoubleClick={() => setZoom(!zoom)}
              className={zoom ? "h-[200%] w-[200%] max-w-none object-contain" : "size-full touch-pan-y object-contain"} />
          </div>
          {many && !zoom && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="btn absolute top-1/2 left-2 size-12 -translate-y-1/2 bg-graphite !p-0 text-white hover:bg-carbon"><ChevronLeft className="size-6" /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="btn absolute top-1/2 right-2 size-12 -translate-y-1/2 bg-graphite !p-0 text-white hover:bg-carbon"><ChevronRight className="size-6" /></button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
