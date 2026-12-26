"use client";
import { Maximize, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { VideoPlayer } from "@/components/site/video";
import { fileUrl, thumbUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Large play button, scrubber and mute for clips uploaded in the admin panel. Linked videos use their own player. */
export function SoundPlayer({ media, title, silent, auto }: { media: Media; title: string; /** Starts by itself, without sound, when it comes into view. Browsers do not allow sound before a tap. */ auto?: boolean; /** No sound to control, and the whole picture matters: full screen instead of mute, and no cropping. */ silent?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [asked, setAsked] = useState(false);   // the sound prompt was answered or closed
  const [tip, setTip] = useState(false);
  const stopped = useRef(false);               // the visitor pressed pause, so leave it paused
  const start = (v: HTMLVideoElement) => {
    for (const other of document.querySelectorAll<HTMLVideoElement>("video[data-sound]")) if (other !== v) other.pause();
    v.play().catch(() => {});
  };
  useEffect(() => {
    const v = ref.current;
    if (!v || silent) return;
    let heard = false;
    const seen = new IntersectionObserver(([e]) => {
      if (Number.isFinite(v.duration)) setLength(v.duration);   // may have loaded before this page was ready
      if (e.intersectionRatio < 0.35) return v.pause();
      if (!auto || e.intersectionRatio < 0.6 || !v.paused || stopped.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if ([...document.querySelectorAll<HTMLVideoElement>("video[data-sound]")].some((o) => !o.paused)) return;
      if (!heard && v.currentTime === 0) { v.muted = true; v.loop = true; }
      heard = true;
      v.play().catch(() => {});
    }, { threshold: [0, 0.35, 0.6] });
    seen.observe(v);
    return () => seen.disconnect();
  }, [auto, silent]);
  useEffect(() => { if (!tip) return; const t = setTimeout(() => setTip(false), 5000); return () => clearTimeout(t); }, [tip]);
  if (media.kind !== "video") return <VideoPlayer media={media} title={title} />;
  const measure = (v: HTMLVideoElement) => setLength(Number.isFinite(v.duration) ? v.duration : 0);
  const toggle = () => { const v = ref.current!; stopped.current = !v.paused; if (v.paused) start(v); else v.pause(); };
  const tall = !silent && !!media.width && !!media.height && media.height > media.width;   // filmed upright on a phone
  const prompt = !!auto && playing && muted && !asked;
  const soundOn = () => { const v = ref.current!; v.muted = false; v.volume = 1; v.loop = false; v.currentTime = 0; setAsked(true); setTip(true); start(v); };
  return (
    <div>
      <div className="relative">
      <video ref={ref} data-sound={silent ? undefined : ""} playsInline muted={silent} preload="metadata" poster={thumbUrl(media, 960) ?? undefined} src={fileUrl(media.path!)} aria-label={title} onClick={prompt ? soundOn : toggle} style={silent && media.width && media.height ? { aspectRatio: `${media.width} / ${media.height}` } : undefined} className={`w-full cursor-pointer bg-graphite ${silent ? "object-contain" : `object-cover ${tall ? "aspect-4/5 sm:aspect-3/4" : "aspect-video"}`}`}
        onPlay={(e) => { setPlaying(true); measure(e.currentTarget); }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onLoadedMetadata={(e) => measure(e.currentTarget)} onDurationChange={(e) => measure(e.currentTarget)} />
      {prompt && (
        <div className="absolute inset-x-3 bottom-3 flex animate-[rise_.4s_ease-out] items-stretch bg-midnight/95 sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-max sm:-translate-x-1/2">
          <button type="button" onClick={soundOn} className="flex min-h-14 flex-1 items-center gap-3 px-4 text-left text-white hover:text-electric">
            <Volume2 className="size-6 shrink-0 text-electric" aria-hidden="true" />
            <span><span className="block font-semibold">Hear this exhaust</span><span className="block text-sm text-silver">Tap and turn up your volume</span></span>
          </button>
          <button type="button" onClick={() => setAsked(true)} aria-label="Keep the sound off" className="grid w-12 shrink-0 place-items-center text-silver hover:text-white"><X className="size-5" aria-hidden="true" /></button>
        </div>
      )}
      <p role="status" className={tip && playing && !muted ? "pointer-events-none absolute top-3 left-3 flex items-center gap-2 bg-midnight/95 px-3 py-2 text-sm font-medium text-white" : "sr-only"}>{tip && playing && !muted && <><Volume2 className="size-4 text-electric" aria-hidden="true" />Sound is on. Turn up your volume</>}</p>
      </div>
      <div className={`flex min-w-0 items-center gap-3 bg-graphite pr-3 sm:gap-4 sm:pr-4 ${tall ? "relative pt-3" : ""}`}>
        <button type="button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"}: ${title}`} className="grid size-16 shrink-0 place-items-center bg-electric text-midnight hover:bg-electric-hi">
          {playing ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current" />}
        </button>
        <input type="range" min={0} max={length || 1} step={0.1} value={Math.min(time, length || 1)} onChange={(e) => { ref.current!.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }} aria-label={`Position in ${title}`} aria-valuetext={`${clock(time)} of ${clock(length)}`} className={tall ? "absolute inset-x-0 -top-3 h-6 w-full accent-electric" : "h-11 min-w-0 flex-1 accent-electric"} />
        <span className={`text-sm text-white tabular-nums ${tall ? "flex-1" : ""}`}>{clock(time)}{length > 0 && ` / ${clock(length)}`}</span>
        {silent && <button type="button" aria-label={`Full screen: ${title}`} className="grid size-11 shrink-0 place-items-center text-white hover:text-electric" onClick={() => {
          // iPhones only offer full screen through their own method.
          const v = ref.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
          if (v.requestFullscreen) void v.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.();
        }}><Maximize className="size-5" /></button>}
        {!silent && <button type="button" onClick={() => { const v = ref.current!; v.muted = !v.muted; if (!v.muted) v.loop = false; setAsked(true); }} aria-label={muted ? "Turn sound on" : "Turn sound off"} className="grid size-11 shrink-0 place-items-center text-white hover:text-electric">{muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</button>}
      </div>
    </div>
  );
}
