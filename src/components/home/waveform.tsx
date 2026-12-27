"use client";
import { useEffect, useState } from "react";

/** Shows where a clip is, and moves through it. The shape is measured from the clip's own sound. */
export function Waveform({ clip, title, peaks }: { clip: string; title: string; peaks?: number[] }) {
  const [t, setT] = useState(0), [length, setLength] = useState(0);
  const video = () => document.querySelector<HTMLVideoElement>(`video[data-clip="${clip}"]`);
  useEffect(() => {
    const v = video();
    if (!v) return;
    const update = () => { setT(v.currentTime); if (Number.isFinite(v.duration)) setLength(v.duration); };
    update();
    for (const e of ["timeupdate", "loadedmetadata", "seeked"]) v.addEventListener(e, update);
    return () => { for (const e of ["timeupdate", "loadedmetadata", "seeked"]) v.removeEventListener(e, update); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the video is found again only when the clip changes
  }, [clip]);
  const done = length ? t / length : 0;
  const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <div>
      <div className="relative h-16 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-electric">
        <div aria-hidden="true" className="flex h-full items-center gap-[2px]">
          {peaks ? peaks.map((p, i) => <span key={i} className={`min-w-0 flex-1 ${i / peaks.length < done ? "bg-electric" : "bg-edge"}`} style={{ height: `${p}%` }} />) : <span className="h-1 w-full bg-edge"><span className="block h-full bg-electric" style={{ width: `${done * 100}%` }} /></span>}
        </div>
        <input type="range" min={0} max={length || 1} step={0.1} value={Math.min(t, length || 1)} onChange={(e) => { const v = video(); if (v) v.currentTime = Number(e.target.value); }} aria-label={`Position in ${title}`} aria-valuetext={`${time(t)} of ${time(length)}`} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </div>
      <p className="mt-2 flex justify-between gap-4 text-sm"><span className="font-semibold text-white">{title}</span><span className={`whitespace-nowrap tabular-nums ${length ? "" : "invisible"}`}>{time(t)} / {time(length)}</span></p>
    </div>
  );
}
