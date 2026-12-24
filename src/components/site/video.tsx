"use client";
import { Play } from "lucide-react";
import { useState } from "react";
import { embedUrl, fileUrl, thumbUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

/** Nothing is downloaded until the visitor presses play, and nothing plays on its own. */
export function VideoPlayer({ media, title, className = "aspect-video" }: { media: Media; title: string; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const thumb = thumbUrl(media, 960);
  if (media.kind === "video") {
    return <video controls playsInline preload={thumb ? "none" : "metadata"} poster={thumb ?? undefined} src={fileUrl(media.path!)} aria-label={title} className={`w-full rounded bg-midnight object-contain ${className}`} />;
  }
  if (playing) {
    return <iframe src={embedUrl(media)} title={title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className={`w-full rounded border-0 bg-midnight ${media.provider === "instagram" ? "h-[34rem]" : className}`} />;
  }
  return (
    <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`} className={`group/play relative block w-full overflow-hidden rounded bg-carbon ${className}`}>
      {thumb && <img src={thumb} alt="" loading="lazy" className="size-full object-cover" />}
      <span className="absolute inset-0 grid place-items-center bg-midnight/30 transition-colors group-hover/play:bg-midnight/10">
        <span className="grid size-16 place-items-center rounded-full bg-electric text-midnight"><Play className="ml-1 size-7 fill-current" aria-hidden="true" /></span>
      </span>
    </button>
  );
}
