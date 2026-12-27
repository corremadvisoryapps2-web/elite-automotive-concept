"use client";
import { Play, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { VideoPlayer } from "@/components/site/video";
import { fileUrl, thumbUrl } from "@/lib/media";
import { emit } from "@/lib/track";
import type { Media } from "@/lib/types";

type Props = {
  media: Media; title: string;
  /** Lets a waveform elsewhere on the page follow this video. */ clip?: string;
  /** Has sound worth hearing, so it can be turned on and off. */ sound?: boolean;
  /** Starts by itself, without sound, when it comes into view. Browsers do not allow sound before a tap. */ auto?: boolean;
  /** Size and position of the picture. */ className?: string;
};
const players = () => [...document.querySelectorAll<HTMLVideoElement>("video[data-sound]")];

/** A clip without a control bar: tap to play or pause. It stops when scrolled past, and only one plays at a time. Linked videos use their own player. */
export function SoundPlayer({ media, title, clip, sound, auto, className }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(!sound);
  const [icon, setIcon] = useState(!auto);      // the play symbol: not needed on a video that is about to start by itself
  const [asked, setAsked] = useState(false);    // the sound prompt was answered or closed
  const [tip, setTip] = useState(false);
  const stopped = useRef(false);                // the visitor paused it, so leave it paused
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let begun = false;
    const seen = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio < 0.35) return v.pause();
      if (!auto || e.intersectionRatio < 0.6 || !v.paused || stopped.current || players().some((o) => !o.paused)) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setIcon(true);
      if (!begun) v.muted = true;
      begun = true;
      v.play().catch((err: DOMException) => { if (err.name === "NotAllowedError") setIcon(true); });
    }, { threshold: [0, 0.35, 0.6] });
    seen.observe(v);
    return () => seen.disconnect();
  }, [auto]);
  useEffect(() => { if (!tip) return; const t = setTimeout(() => setTip(false), 5000); return () => clearTimeout(t); }, [tip]);
  if (media.kind !== "video") return <VideoPlayer media={media} title={title} />;

  const start = (v: HTMLVideoElement) => {
    for (const other of players()) if (other !== v) other.pause();
    v.play().catch(() => {});
  };
  const toggle = () => { const v = ref.current!; stopped.current = !v.paused; setIcon(true); if (v.paused) start(v); else v.pause(); };
  const soundOn = () => { const v = ref.current!; v.muted = false; v.volume = 1; v.currentTime = 0; setAsked(true); setTip(true); start(v); emit("clip_sound", { title }); };
  const prompt = !!auto && playing && muted && !asked;
  const tall = !!media.width && !!media.height && media.height > media.width;   // filmed upright on a phone
  return (
    <div className="relative">
      <video ref={ref} data-sound="" data-clip={clip} playsInline loop={auto} muted={!sound} preload="metadata" poster={thumbUrl(media, 960) ?? undefined} src={fileUrl(media.path!)} aria-label={title}
        className={`w-full bg-graphite object-cover ${className ?? (tall ? "aspect-4/5 sm:aspect-3/4" : "aspect-video")}`}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onVolumeChange={(e) => setMuted(e.currentTarget.muted)} />
      <button type="button" onClick={prompt ? soundOn : toggle} aria-label={prompt ? `Turn sound on: ${title}` : `${playing ? "Pause" : "Play"}: ${title}`} className="group absolute inset-0 grid place-items-center">
        {!playing && icon && <span className="grid size-16 place-items-center bg-electric text-midnight transition-colors group-hover:bg-electric-hi"><Play className="size-7 fill-current" aria-hidden="true" /></span>}
      </button>
      {prompt && (
        <div className="absolute inset-x-3 bottom-3 flex animate-[rise_.4s_ease-out] items-stretch bg-midnight/95 sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-max sm:-translate-x-1/2">
          <button type="button" onClick={soundOn} className="flex min-h-14 flex-1 items-center gap-3 px-4 text-left text-white hover:text-electric">
            <Volume2 className="size-6 shrink-0 text-electric" aria-hidden="true" />
            <span><span className="block font-semibold">Hear this exhaust</span><span className="block text-sm text-silver">Tap and turn up your volume</span></span>
          </button>
          <button type="button" onClick={() => setAsked(true)} aria-label="Keep the sound off" className="grid w-12 shrink-0 place-items-center text-silver hover:text-white"><X className="size-5" aria-hidden="true" /></button>
        </div>
      )}
      {sound && playing && !prompt && (
        <button type="button" onClick={() => { const v = ref.current!; v.muted = !v.muted; }} aria-label={muted ? "Turn sound on" : "Turn sound off"} className="absolute right-3 bottom-3 grid size-11 place-items-center bg-midnight/80 text-white hover:text-electric">{muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</button>
      )}
      <p role="status" className={tip && playing && !muted ? "pointer-events-none absolute top-3 left-3 flex items-center gap-2 bg-midnight/95 px-3 py-2 text-sm font-medium text-white" : "sr-only"}>{tip && playing && !muted && <><Volume2 className="size-4 text-electric" aria-hidden="true" />Sound is on. Turn up your volume</>}</p>
    </div>
  );
}
