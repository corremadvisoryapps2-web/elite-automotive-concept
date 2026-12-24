"use client";
import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useRef, useState } from "react";
import { VideoPlayer } from "@/components/site/video";
import { fileUrl, thumbUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Large play button, scrubber and mute for clips uploaded in the admin panel. Linked videos use their own player. */
export function SoundPlayer({ media, title, silent }: { media: Media; title: string; /** No sound to control, and the whole picture matters: full screen instead of mute, and no cropping. */ silent?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  if (media.kind !== "video") return <VideoPlayer media={media} title={title} />;
  const toggle = () => { const v = ref.current!; if (v.paused) void v.play().catch(() => {}); else v.pause(); };
  return (
    <div>
      <video ref={ref} playsInline muted={silent} preload="metadata" poster={thumbUrl(media, 960) ?? undefined} src={fileUrl(media.path!)} aria-label={title} onClick={toggle} style={silent && media.width && media.height ? { aspectRatio: `${media.width} / ${media.height}` } : undefined} className={`w-full cursor-pointer bg-graphite ${silent ? "object-contain" : "aspect-video object-cover"}`}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setLength(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} onDurationChange={(e) => setLength(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} />
      <div className="flex min-w-0 items-center gap-3 bg-graphite pr-3 sm:gap-4 sm:pr-4">
        <button type="button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"}: ${title}`} className="grid size-16 shrink-0 place-items-center bg-electric text-midnight hover:bg-electric-hi">
          {playing ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current" />}
        </button>
        <input type="range" min={0} max={length || 1} step={0.1} value={Math.min(time, length || 1)} onChange={(e) => { ref.current!.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }} aria-label={`Position in ${title}`} aria-valuetext={`${clock(time)} of ${clock(length)}`} className="h-11 min-w-0 flex-1 accent-electric" />
        <span className="text-sm text-white tabular-nums">{clock(time)}{length > 0 && ` / ${clock(length)}`}</span>
        {silent && <button type="button" aria-label={`Full screen: ${title}`} className="grid size-11 shrink-0 place-items-center text-white hover:text-electric" onClick={() => {
          // iPhones only offer full screen through their own method.
          const v = ref.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
          if (v.requestFullscreen) void v.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.();
        }}><Maximize className="size-5" /></button>}
        {!silent && <button type="button" onClick={() => { ref.current!.muted = !ref.current!.muted; }} aria-label={muted ? "Turn sound on" : "Turn sound off"} className="grid size-11 shrink-0 place-items-center text-white hover:text-electric">{muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</button>}
      </div>
    </div>
  );
}
