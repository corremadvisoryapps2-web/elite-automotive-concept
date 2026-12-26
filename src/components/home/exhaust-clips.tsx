"use client";
import { ArrowRight, ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Clip } from "@/lib/data";
import { SoundPlayer } from "./sound-player";

/** One large video that plays by itself, beside the text. The others open below it on request, so they are not downloaded before that. */
export function ExhaustClips({ clips: [lead, ...more], children, link }: { clips: Clip[]; children: ReactNode; link: ReactNode }) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    list.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [open]);
  return (
    <>
      <div className="grid lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr]">
        <div className="wrap pb-10 lg:col-start-2 lg:row-start-2 lg:mx-0 lg:max-w-[40rem] lg:pb-0 lg:pl-16">{children}</div>
        <figure className="min-w-0 lg:col-start-1 lg:row-span-4 lg:row-start-1">
          <SoundPlayer key={lead.id} media={lead.media} title={lead.title} sound auto className="aspect-4/5 object-[50%_40%] sm:aspect-square lg:aspect-auto lg:h-[calc(100svh-5rem)] lg:max-h-[58rem] lg:min-h-[32rem]" />
          <figcaption className="sr-only">{lead.title}</figcaption>
        </figure>
        <div className="wrap flex flex-wrap gap-3 pt-6 lg:col-start-2 lg:row-start-3 lg:mx-0 lg:max-w-[40rem] lg:pt-10 lg:pl-16">
          {more.length > 0 && (
            <button type="button" aria-expanded={open} aria-controls="more-clips" onClick={() => setOpen(!open)} className="btn btn-primary">
              {open ? <>Show fewer videos<ArrowUp className="size-4" aria-hidden="true" /></> : <>See more videos<ArrowRight className="size-4" aria-hidden="true" /></>}
            </button>
          )}
          {link}
        </div>
      </div>
      {open && (
        <ul id="more-clips" ref={list} tabIndex={-1} aria-label="More exhaust videos" className="wrap mt-10 grid animate-[rise_.4s_ease-out] gap-x-6 gap-y-10 outline-none sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {more.map((c) => (
            <li key={c.id}><figure><SoundPlayer media={c.media} title={c.title} sound={c.sound} /><figcaption className="mt-3 text-sm font-semibold text-white">{c.title}</figcaption></figure></li>
          ))}
        </ul>
      )}
    </>
  );
}
