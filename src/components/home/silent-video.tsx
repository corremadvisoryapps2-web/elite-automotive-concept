"use client";
import { Maximize } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { VideoPlayer } from "@/components/site/video";
import { fileUrl, thumbUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

/** Plays by itself, without sound, while it is in view and stops when scrolled past. A tap also pauses it. */
export function SilentVideo({ media, title }: { media: Media; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [controls, setControls] = useState(false);   // only where the browser or visitor does not allow videos to start by themselves
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let left = true;   // a visitor's own pause lasts until they scroll away
    const seen = new IntersectionObserver(([e]) => {
      if (document.fullscreenElement === v) return;
      if (e.intersectionRatio < 0.25) { left = true; return v.pause(); }
      if (e.intersectionRatio < 0.5 || !left) return;
      left = false;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setControls(true);
      v.muted = true;
      v.play().catch((err: DOMException) => { if (err.name === "NotAllowedError") setControls(true); });
    }, { threshold: [0, 0.25, 0.5] });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);
  if (media.kind !== "video") return <VideoPlayer media={media} title={title} />;
  const toggle = () => { const v = ref.current!; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  return (
    <div className="relative">
      <video ref={ref} muted loop playsInline controls={controls} preload="metadata" poster={thumbUrl(media, 960) ?? undefined} src={fileUrl(media.path!)} aria-label={title} onClick={controls ? undefined : toggle}
        style={media.width && media.height ? { aspectRatio: `${media.width} / ${media.height}` } : undefined} className="w-full bg-graphite object-contain" />
      {!controls && <button type="button" aria-label={`Full screen: ${title}`} className="absolute right-2 bottom-2 grid size-11 place-items-center bg-midnight/80 text-white hover:text-electric" onClick={() => {
        // iPhones only offer full screen through their own method.
        const v = ref.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
        if (v.requestFullscreen) void v.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.();
      }}><Maximize className="size-5" /></button>}
    </div>
  );
}
