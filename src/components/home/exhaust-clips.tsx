"use client";
import { ArrowRight, ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Clip } from "@/lib/data";
import { SoundPlayer } from "./sound-player";

/** One video that plays by itself. The others open below it on request, so they are not downloaded before that. */
export function ExhaustClips({ clips: [lead, ...more] }: { clips: Clip[] }) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    list.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [open]);
  return (
    <>
      <figure className="min-w-0">
        <SoundPlayer key={lead.id} media={lead.media} title={lead.title} sound auto />
        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <span className="text-sm font-semibold text-white">{lead.title}</span>
          {more.length > 0 && (
            <button type="button" aria-expanded={open} aria-controls="more-clips" onClick={() => setOpen(!open)} className="btn btn-outline text-sm">
              {open ? <>Show fewer videos<ArrowUp className="size-4" aria-hidden="true" /></> : <>See more videos<ArrowRight className="size-4" aria-hidden="true" /></>}
            </button>
          )}
        </figcaption>
      </figure>
      {open && (
        <ul id="more-clips" ref={list} tabIndex={-1} aria-label="More exhaust videos" className="grid animate-[rise_.4s_ease-out] gap-x-6 gap-y-10 outline-none sm:grid-cols-2 lg:col-span-2 lg:grid-cols-3">
          {more.map((c) => (
            <li key={c.id}><figure><SoundPlayer media={c.media} title={c.title} sound={c.sound} /><figcaption className="mt-3 text-sm font-semibold text-white">{c.title}</figcaption></figure></li>
          ))}
        </ul>
      )}
    </>
  );
}
